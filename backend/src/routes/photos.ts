import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { supabaseService } from '@/services/supabase'
import { fileService } from '@/services/file'
import { UploadPhotoSchema } from '@/types'
import type { ApiResponse, Photo } from '@/types'

const photos = new Hono()

// Upload photo
photos.post(
  '/',
  zValidator('form', UploadPhotoSchema),
  async (c) => {
    try {
      const formData = c.req.valid('form')
      const file = await c.req.formData().then(fd => fd.get('photo') as File)
      
      if (!file) {
        const response: ApiResponse = {
          success: false,
          error: 'No photo file provided',
        }
        return c.json(response, 400)
      }

      // Convert file to buffer
      const arrayBuffer = await file.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)

      // Validate image file
      const validation = fileService.validateImageFile(buffer)
      if (!validation.valid) {
        const response: ApiResponse = {
          success: false,
          error: validation.error,
        }
        return c.json(response, 400)
      }

      // Save photo files
      const fileUrls = await fileService.savePhoto(
        buffer,
        formData.session_id,
        formData.layout_id
      )

      // Save photo record to database
      const photo = await supabaseService.createPhoto({
        session_id: formData.session_id,
        layout_id: formData.layout_id,
        original_url: fileUrls.originalUrl,
        processed_url: fileUrls.processedUrl,
        thumbnail_url: fileUrls.thumbnailUrl,
        template_id: formData.template_id,
        branding_data: formData.branding_data,
        metadata: {
          filename: fileUrls.filename,
          file_size: buffer.length,
          original_filename: file.name,
        },
      })

      const response: ApiResponse<Photo> = {
        success: true,
        data: photo,
        message: 'Photo uploaded successfully',
      }

      return c.json(response, 201)
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to upload photo',
      }
      return c.json(response, 500)
    }
  }
)

// Get photo by ID
photos.get('/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const photo = await supabaseService.getPhoto(id)

    if (!photo) {
      const response: ApiResponse = {
        success: false,
        error: 'Photo not found',
      }
      return c.json(response, 404)
    }

    const response: ApiResponse<Photo> = {
      success: true,
      data: photo,
    }

    return c.json(response)
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get photo',
    }
    return c.json(response, 500)
  }
})

// Apply template to photo
photos.post('/:id/template', async (c) => {
  try {
    const id = c.req.param('id')
    const { template_id, branding_data } = await c.req.json()

    const photo = await supabaseService.getPhoto(id)
    if (!photo) {
      const response: ApiResponse = {
        success: false,
        error: 'Photo not found',
      }
      return c.json(response, 404)
    }

    // Apply template
    const processedUrl = await fileService.applyTemplate(
      photo.processed_url || photo.original_url,
      template_id,
      branding_data
    )

    // Update photo record
    const updatedPhoto = await supabaseService.updatePhoto(id, {
      processed_url: processedUrl,
      template_id,
      branding_data,
    })

    const response: ApiResponse<Photo> = {
      success: true,
      data: updatedPhoto,
      message: 'Template applied successfully',
    }

    return c.json(response)
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to apply template',
    }
    return c.json(response, 500)
  }
})

// Download photo file
photos.get('/:id/download', async (c) => {
  try {
    const id = c.req.param('id')
    const type = c.req.query('type') as 'original' | 'processed' | 'thumbnail' || 'processed'

    const photo = await supabaseService.getPhoto(id)
    if (!photo) {
      return c.json({ error: 'Photo not found' }, 404)
    }

    const filename = photo.metadata?.filename
    if (!filename) {
      return c.json({ error: 'Photo file not found' }, 404)
    }

    const buffer = await fileService.getPhotoBuffer(filename, type)
    if (!buffer) {
      return c.json({ error: 'Photo file not found' }, 404)
    }

    // Set appropriate headers
    c.header('Content-Type', 'image/jpeg')
    c.header('Content-Length', buffer.length.toString())
    c.header('Content-Disposition', `attachment; filename="${filename}"`)

    return c.body(buffer)
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to download photo',
    }
    return c.json(response, 500)
  }
})

// Delete photo
photos.delete('/:id', async (c) => {
  try {
    const id = c.req.param('id')
    
    const photo = await supabaseService.getPhoto(id)
    if (!photo) {
      const response: ApiResponse = {
        success: false,
        error: 'Photo not found',
      }
      return c.json(response, 404)
    }

    // Delete files
    const filename = photo.metadata?.filename
    if (filename) {
      await fileService.deletePhoto(filename)
    }

    // Note: In a real implementation, you'd also delete the database record
    // This is simplified for demo purposes

    const response: ApiResponse = {
      success: true,
      message: 'Photo deleted successfully',
    }

    return c.json(response)
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete photo',
    }
    return c.json(response, 500)
  }
})

export { photos }