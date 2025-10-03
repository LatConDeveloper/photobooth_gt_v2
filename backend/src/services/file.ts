import fs from 'fs/promises'
import path from 'path'
import sharp from 'sharp'
import { v4 as uuidv4 } from 'uuid'

export class FileService {
  private uploadDir: string
  private baseUrl: string

  constructor() {
    this.uploadDir = process.env.UPLOAD_DIR || './uploads'
    this.baseUrl = process.env.BASE_URL || 'http://localhost:3000'
    this.ensureUploadDirectory()
  }

  private async ensureUploadDirectory() {
    try {
      await fs.access(this.uploadDir)
    } catch {
      await fs.mkdir(this.uploadDir, { recursive: true })
      await fs.mkdir(path.join(this.uploadDir, 'originals'), { recursive: true })
      await fs.mkdir(path.join(this.uploadDir, 'processed'), { recursive: true })
      await fs.mkdir(path.join(this.uploadDir, 'thumbnails'), { recursive: true })
    }
  }

  async savePhoto(
    buffer: Buffer,
    sessionId: string,
    layoutId: string
  ): Promise<{
    originalUrl: string
    processedUrl?: string
    thumbnailUrl?: string
    filename: string
  }> {
    const filename = `${sessionId}_${layoutId}_${uuidv4()}.jpg`
    const originalPath = path.join(this.uploadDir, 'originals', filename)
    
    // Save original
    await fs.writeFile(originalPath, buffer)
    
    // Generate processed version (optimize for web)
    const processedPath = path.join(this.uploadDir, 'processed', filename)
    await sharp(buffer)
      .jpeg({ quality: 85, progressive: true })
      .resize(1920, 1080, { fit: 'inside', withoutEnlargement: true })
      .toFile(processedPath)
    
    // Generate thumbnail
    const thumbnailPath = path.join(this.uploadDir, 'thumbnails', filename)
    await sharp(buffer)
      .jpeg({ quality: 80 })
      .resize(400, 300, { fit: 'cover' })
      .toFile(thumbnailPath)

    return {
      originalUrl: `${this.baseUrl}/uploads/originals/${filename}`,
      processedUrl: `${this.baseUrl}/uploads/processed/${filename}`,
      thumbnailUrl: `${this.baseUrl}/uploads/thumbnails/${filename}`,
      filename,
    }
  }

  async applyTemplate(
    originalPath: string,
    templateId: string,
    brandingData?: Record<string, any>
  ): Promise<string> {
    // This is a simplified template application
    // In production, this would use more sophisticated image processing
    
    const inputPath = path.join(this.uploadDir, 'processed', path.basename(originalPath))
    const outputFilename = `templated_${uuidv4()}.jpg`
    const outputPath = path.join(this.uploadDir, 'processed', outputFilename)
    
    let imageProcessor = sharp(inputPath)
    
    // Apply basic processing based on template
    switch (templateId) {
      case 'vintage':
        imageProcessor = imageProcessor
          .modulate({ saturation: 0.8, brightness: 1.1 })
          .tint({ r: 255, g: 240, b: 200 })
        break
      
      case 'bw':
        imageProcessor = imageProcessor.grayscale()
        break
      
      case 'sepia':
        imageProcessor = imageProcessor
          .grayscale()
          .tint({ r: 255, g: 240, b: 200 })
        break
      
      case 'vibrant':
        imageProcessor = imageProcessor
          .modulate({ saturation: 1.3, brightness: 1.05 })
        break
      
      default:
        // No special processing for unknown templates
        break
    }
    
    // Add text overlay if branding data is provided
    if (brandingData?.text) {
      // This would require additional SVG overlay processing
      // For now, we'll just apply the base template
    }
    
    await imageProcessor
      .jpeg({ quality: 90 })
      .toFile(outputPath)
    
    return `${this.baseUrl}/uploads/processed/${outputFilename}`
  }

  async deletePhoto(filename: string): Promise<void> {
    const originalPath = path.join(this.uploadDir, 'originals', filename)
    const processedPath = path.join(this.uploadDir, 'processed', filename)
    const thumbnailPath = path.join(this.uploadDir, 'thumbnails', filename)
    
    try {
      await Promise.all([
        fs.unlink(originalPath).catch(() => {}),
        fs.unlink(processedPath).catch(() => {}),
        fs.unlink(thumbnailPath).catch(() => {}),
      ])
    } catch (error) {
      console.error('Failed to delete photo files:', error)
    }
  }

  async getPhotoBuffer(filename: string, type: 'original' | 'processed' | 'thumbnail' = 'processed'): Promise<Buffer | null> {
    try {
      const filePath = path.join(this.uploadDir, `${type}s`, filename)
      return await fs.readFile(filePath)
    } catch {
      return null
    }
  }

  async getPhotoStats(): Promise<{
    totalPhotos: number
    totalSize: number
    diskUsage: number
  }> {
    try {
      const originalFiles = await fs.readdir(path.join(this.uploadDir, 'originals'))
      const processedFiles = await fs.readdir(path.join(this.uploadDir, 'processed'))
      const thumbnailFiles = await fs.readdir(path.join(this.uploadDir, 'thumbnails'))
      
      let totalSize = 0
      
      // Calculate total size
      for (const file of originalFiles) {
        const stats = await fs.stat(path.join(this.uploadDir, 'originals', file))
        totalSize += stats.size
      }
      
      for (const file of processedFiles) {
        const stats = await fs.stat(path.join(this.uploadDir, 'processed', file))
        totalSize += stats.size
      }
      
      for (const file of thumbnailFiles) {
        const stats = await fs.stat(path.join(this.uploadDir, 'thumbnails', file))
        totalSize += stats.size
      }
      
      return {
        totalPhotos: originalFiles.length,
        totalSize,
        diskUsage: totalSize,
      }
    } catch (error) {
      console.error('Failed to get photo stats:', error)
      return {
        totalPhotos: 0,
        totalSize: 0,
        diskUsage: 0,
      }
    }
  }

  validateImageFile(buffer: Buffer): { valid: boolean; error?: string } {
    // Basic validation - check if it's a valid image
    const maxSize = parseInt(process.env.MAX_FILE_SIZE || '10485760') // 10MB default
    
    if (buffer.length > maxSize) {
      return {
        valid: false,
        error: `File size exceeds maximum allowed size of ${maxSize} bytes`,
      }
    }
    
    // Check file signature for JPEG
    if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
      return { valid: true }
    }
    
    // Check file signature for PNG
    if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) {
      return { valid: true }
    }
    
    return {
      valid: false,
      error: 'Invalid image file format. Only JPEG and PNG are supported.',
    }
  }
}

export const fileService = new FileService()