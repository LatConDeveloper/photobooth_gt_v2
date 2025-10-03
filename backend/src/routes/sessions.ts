import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { supabaseService } from '@/services/supabase'
import { CreateSessionSchema } from '@/types'
import type { ApiResponse, Session } from '@/types'

const sessions = new Hono()

// Create new session
sessions.post(
  '/',
  zValidator('json', CreateSessionSchema),
  async (c) => {
    try {
      const sessionData = c.req.valid('json')
      
      const session = await supabaseService.createSession({
        mode: sessionData.mode,
        device_id: sessionData.device_id,
        status: 'active',
        metadata: sessionData.metadata,
      })

      const response: ApiResponse<Session> = {
        success: true,
        data: session,
        message: 'Session created successfully',
      }

      return c.json(response, 201)
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create session',
      }
      return c.json(response, 500)
    }
  }
)

// Get session by ID
sessions.get('/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const session = await supabaseService.getSession(id)

    if (!session) {
      const response: ApiResponse = {
        success: false,
        error: 'Session not found',
      }
      return c.json(response, 404)
    }

    const response: ApiResponse<Session> = {
      success: true,
      data: session,
    }

    return c.json(response)
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get session',
    }
    return c.json(response, 500)
  }
})

// Complete session
sessions.patch('/:id/complete', async (c) => {
  try {
    const id = c.req.param('id')
    const session = await supabaseService.completeSession(id)

    const response: ApiResponse<Session> = {
      success: true,
      data: session,
      message: 'Session completed successfully',
    }

    return c.json(response)
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to complete session',
    }
    return c.json(response, 500)
  }
})

// Cancel session
sessions.patch('/:id/cancel', async (c) => {
  try {
    const id = c.req.param('id')
    const session = await supabaseService.updateSession(id, {
      status: 'cancelled',
      completed_at: new Date().toISOString(),
    })

    const response: ApiResponse<Session> = {
      success: true,
      data: session,
      message: 'Session cancelled successfully',
    }

    return c.json(response)
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to cancel session',
    }
    return c.json(response, 500)
  }
})

// Get session photos
sessions.get('/:id/photos', async (c) => {
  try {
    const id = c.req.param('id')
    const photos = await supabaseService.getPhotosBySession(id)

    const response: ApiResponse = {
      success: true,
      data: photos,
    }

    return c.json(response)
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get session photos',
    }
    return c.json(response, 500)
  }
})

// Get session analytics
sessions.get('/analytics/stats', async (c) => {
  try {
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    
    const stats = await supabaseService.getSessionStats(startDate, endDate)

    // Process stats
    const analytics = {
      total_sessions: stats.length,
      completed_sessions: stats.filter(s => s.status === 'completed').length,
      active_sessions: stats.filter(s => s.status === 'active').length,
      cancelled_sessions: stats.filter(s => s.status === 'cancelled').length,
      mode_breakdown: stats.reduce((acc, session) => {
        acc[session.mode] = (acc[session.mode] || 0) + 1
        return acc
      }, {} as Record<string, number>),
    }

    const response: ApiResponse = {
      success: true,
      data: analytics,
    }

    return c.json(response)
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get session analytics',
    }
    return c.json(response, 500)
  }
})

export { sessions }