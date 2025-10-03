import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { supabaseService } from '@/services/supabase'
import { AdminAuthSchema, UpdateAdminConfigSchema } from '@/types'
import type { ApiResponse, AdminConfig, SystemStatus } from '@/types'

const admin = new Hono()

// Admin authentication
admin.post(
  '/auth',
  zValidator('json', AdminAuthSchema),
  async (c) => {
    try {
      const { pin } = c.req.valid('json')
      
      // Get stored PIN hash from environment
      const storedHash = process.env.ADMIN_PIN_HASH
      if (!storedHash) {
        const response: ApiResponse = {
          success: false,
          error: 'Admin PIN not configured',
        }
        return c.json(response, 500)
      }

      // Verify PIN
      const isValid = await bcrypt.compare(pin, storedHash)
      if (!isValid) {
        const response: ApiResponse = {
          success: false,
          error: 'Invalid PIN',
        }
        return c.json(response, 401)
      }

      // Generate JWT token
      const token = jwt.sign(
        { role: 'admin', timestamp: Date.now() },
        process.env.JWT_SECRET!,
        { expiresIn: '2h' }
      )

      const response: ApiResponse = {
        success: true,
        data: { token },
        message: 'Authentication successful',
      }

      return c.json(response)
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Authentication failed',
      }
      return c.json(response, 500)
    }
  }
)

// Get admin configuration
admin.get('/config', async (c) => {
  try {
    const config = await supabaseService.getAdminConfig()
    
    // Return default config if none exists
    const defaultConfig: AdminConfig = {
      id: 'default',
      mode: 'coin-op',
      pricing: {
        photo_price: 5.00,
        print_price: 10.00,
      },
      services: {
        printing_enabled: true,
        digital_delivery_enabled: true,
        payment_required: true,
      },
      hardware: {
        camera_enabled: true,
        printer_enabled: true,
        external_camera_enabled: false,
      },
      updated_at: new Date().toISOString(),
      updated_by: 'system',
    }

    const response: ApiResponse<AdminConfig> = {
      success: true,
      data: config || defaultConfig,
    }

    return c.json(response)
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get admin config',
    }
    return c.json(response, 500)
  }
})

// Update admin configuration
admin.patch(
  '/config',
  zValidator('json', UpdateAdminConfigSchema),
  async (c) => {
    try {
      const updates = c.req.valid('json')
      
      // Get current config
      const currentConfig = await supabaseService.getAdminConfig()
      
      // Merge updates with current config
      const updatedConfig = await supabaseService.updateAdminConfig({
        ...currentConfig,
        ...updates,
        updated_by: 'admin', // In a real app, this would come from the JWT token
      })

      const response: ApiResponse<AdminConfig> = {
        success: true,
        data: updatedConfig,
        message: 'Configuration updated successfully',
      }

      return c.json(response)
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update admin config',
      }
      return c.json(response, 500)
    }
  }
)

// Get system status
admin.get('/status', async (c) => {
  try {
    // In a real implementation, this would check actual hardware status
    // For now, we'll return mock status
    const status: SystemStatus = {
      camera: 'connected',
      printer: 'connected', 
      payment: 'ready',
      storage: 'online',
      last_updated: new Date().toISOString(),
    }

    // You could add actual hardware checks here:
    // - Check camera availability
    // - Check printer status via DNP SDK
    // - Check Stripe connectivity
    // - Check disk space

    const response: ApiResponse<SystemStatus> = {
      success: true,
      data: status,
    }

    return c.json(response)
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get system status',
    }
    return c.json(response, 500)
  }
})

// Get analytics dashboard data
admin.get('/analytics', async (c) => {
  try {
    const startDate = c.req.query('start_date')
    const endDate = c.req.query('end_date')
    
    // Get session and revenue data
    const [sessionStats, revenueStats] = await Promise.all([
      supabaseService.getSessionStats(startDate, endDate),
      supabaseService.getRevenueStats(startDate, endDate),
    ])

    // Process analytics
    const analytics = {
      sessions: {
        total: sessionStats.length,
        completed: sessionStats.filter(s => s.status === 'completed').length,
        active: sessionStats.filter(s => s.status === 'active').length,
        cancelled: sessionStats.filter(s => s.status === 'cancelled').length,
        by_mode: sessionStats.reduce((acc, session) => {
          acc[session.mode] = (acc[session.mode] || 0) + 1
          return acc
        }, {} as Record<string, number>),
      },
      revenue: {
        total: revenueStats.reduce((sum, order) => sum + order.total_amount, 0),
        orders: revenueStats.length,
        average_order: revenueStats.length > 0 
          ? revenueStats.reduce((sum, order) => sum + order.total_amount, 0) / revenueStats.length 
          : 0,
      },
      period: {
        start_date: startDate,
        end_date: endDate,
      },
    }

    const response: ApiResponse = {
      success: true,
      data: analytics,
    }

    return c.json(response)
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get analytics',
    }
    return c.json(response, 500)
  }
})

// Change admin PIN
admin.post('/change-pin', async (c) => {
  try {
    const { current_pin, new_pin } = await c.req.json()
    
    if (!current_pin || !new_pin) {
      const response: ApiResponse = {
        success: false,
        error: 'Both current and new PIN are required',
      }
      return c.json(response, 400)
    }

    if (new_pin.length !== 4 || !/^\d{4}$/.test(new_pin)) {
      const response: ApiResponse = {
        success: false,
        error: 'New PIN must be exactly 4 digits',
      }
      return c.json(response, 400)
    }

    // Verify current PIN
    const storedHash = process.env.ADMIN_PIN_HASH
    if (!storedHash) {
      const response: ApiResponse = {
        success: false,
        error: 'Admin PIN not configured',
      }
      return c.json(response, 500)
    }

    const isCurrentValid = await bcrypt.compare(current_pin, storedHash)
    if (!isCurrentValid) {
      const response: ApiResponse = {
        success: false,
        error: 'Current PIN is incorrect',
      }
      return c.json(response, 401)
    }

    // Hash new PIN
    const newHash = await bcrypt.hash(new_pin, 10)
    
    // In a real implementation, you would update the environment variable
    // or store it in a secure configuration system
    console.log('New PIN hash (update your environment):', newHash)

    const response: ApiResponse = {
      success: true,
      message: 'PIN changed successfully. Please update your environment configuration.',
    }

    return c.json(response)
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to change PIN',
    }
    return c.json(response, 500)
  }
})

// System restart (placeholder)
admin.post('/restart', async (c) => {
  try {
    // In a real implementation, this would trigger a graceful restart
    // For now, just return a success message
    
    const response: ApiResponse = {
      success: true,
      message: 'System restart initiated',
    }

    // You could implement actual restart logic here:
    // - Close database connections
    // - Stop background services
    // - Send restart signal to process manager (PM2, etc.)
    
    return c.json(response)
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to restart system',
    }
    return c.json(response, 500)
  }
})

export { admin }