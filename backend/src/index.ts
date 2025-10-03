import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { prettyJSON } from 'hono/pretty-json'
import { secureHeaders } from 'hono/secure-headers'
import { etag } from 'hono/etag'
import { serveStatic } from '@hono/node-server/serve-static'
import dotenv from 'dotenv'

// Import routes
import { sessions } from '@/routes/sessions'
import { photos } from '@/routes/photos'
import { admin } from '@/routes/admin'

// Import services
import { emailService } from '@/services/email'
import { smsService } from '@/services/sms'
import { paymentService } from '@/services/payment'
import { supabaseService } from '@/services/supabase'

// Load environment variables
dotenv.config()

// Create Hono app
const app = new Hono()

// Global middleware
app.use('*', logger())
app.use('*', prettyJSON())
app.use('*', secureHeaders())
app.use('*', etag())

// CORS configuration
app.use('*', cors({
  origin: ['http://localhost:3000', 'http://localhost:19006'], // Add your frontend URLs
  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}))

// Serve static files (uploaded photos)
app.use('/uploads/*', serveStatic({ root: './' }))

// Health check endpoint
app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
  })
})

// API routes
app.route('/api/sessions', sessions)
app.route('/api/photos', photos)
app.route('/api/admin', admin)

// Layouts endpoint (static data for now)
app.get('/api/layouts', async (c) => {
  try {
    const layouts = await supabaseService.getLayouts()
    return c.json({
      success: true,
      data: layouts,
    })
  } catch (error) {
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get layouts',
    }, 500)
  }
})

// Templates endpoint
app.get('/api/templates', async (c) => {
  try {
    const templates = await supabaseService.getTemplates()
    return c.json({
      success: true,
      data: templates,
    })
  } catch (error) {
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get templates',
    }, 500)
  }
})

// Orders endpoint
app.post('/api/orders', async (c) => {
  try {
    const orderData = await c.req.json()
    
    // Create order in database
    const order = await supabaseService.createOrder({
      session_id: orderData.session_id,
      photo_ids: orderData.photo_ids,
      total_amount: orderData.total_amount,
      print_quantity: orderData.print_quantity || 0,
      digital_delivery: orderData.digital_delivery || true,
      delivery_methods: orderData.delivery_methods || [],
      delivery_data: orderData.delivery_data,
      payment_status: 'pending',
    })

    // Create payment intent if payment is required
    let paymentIntent = null
    if (orderData.total_amount > 0) {
      const paymentResult = await paymentService.createPaymentIntent(
        Math.round(orderData.total_amount * 100), // Convert to cents
        'usd',
        {
          order_id: order.id,
          session_id: orderData.session_id,
        }
      )
      
      if (paymentResult.success) {
        paymentIntent = paymentResult.paymentIntent
        
        // Update order with payment intent ID
        await supabaseService.updateOrder(order.id, {
          payment_intent_id: paymentIntent!.id,
        })
      }
    }

    return c.json({
      success: true,
      data: {
        order,
        payment_intent: paymentIntent,
      },
      message: 'Order created successfully',
    }, 201)
  } catch (error) {
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create order',
    }, 500)
  }
})

// Delivery endpoints
app.post('/api/delivery/email', async (c) => {
  try {
    const { order_id, email } = await c.req.json()
    
    // Get order and photos
    const order = await supabaseService.getOrder(order_id)
    if (!order) {
      return c.json({
        success: false,
        error: 'Order not found',
      }, 404)
    }

    const photos = await Promise.all(
      order.photo_ids.map(id => supabaseService.getPhoto(id))
    )
    
    const photoUrls = photos
      .filter(photo => photo !== null)
      .map(photo => photo!.processed_url || photo!.original_url)

    // Send email
    const result = await emailService.sendPhotoEmail(email, photoUrls, order.session_id)
    
    if (result.success) {
      return c.json({
        success: true,
        message: 'Email sent successfully',
        data: { message_id: result.messageId },
      })
    } else {
      return c.json({
        success: false,
        error: result.error,
      }, 500)
    }
  } catch (error) {
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send email',
    }, 500)
  }
})

app.post('/api/delivery/sms', async (c) => {
  try {
    const { order_id, phone } = await c.req.json()
    
    // Get order and photos
    const order = await supabaseService.getOrder(order_id)
    if (!order) {
      return c.json({
        success: false,
        error: 'Order not found',
      }, 404)
    }

    const photos = await Promise.all(
      order.photo_ids.map(id => supabaseService.getPhoto(id))
    )
    
    const photoUrls = photos
      .filter(photo => photo !== null)
      .map(photo => photo!.processed_url || photo!.original_url)

    // Validate phone number
    if (!smsService.validatePhoneNumber(phone)) {
      return c.json({
        success: false,
        error: 'Invalid phone number format',
      }, 400)
    }

    // Send SMS
    const result = await smsService.sendPhotoSMS(phone, photoUrls, order.session_id)
    
    if (result.success) {
      return c.json({
        success: true,
        message: 'SMS sent successfully',
        data: { message_sid: result.messageSid },
      })
    } else {
      return c.json({
        success: false,
        error: result.error,
      }, 500)
    }
  } catch (error) {
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send SMS',
    }, 500)
  }
})

// Stripe webhook endpoint
app.post('/api/webhooks/stripe', async (c) => {
  try {
    const body = await c.req.text()
    const signature = c.req.header('stripe-signature')!
    
    const result = await paymentService.handleWebhook(body, signature)
    
    if (!result.success) {
      return c.json({ error: result.error }, 400)
    }

    const event = result.event!
    
    // Handle different event types
    switch (event.type) {
      case 'payment_intent.succeeded':
        // Update order status
        const paymentIntent = event.data.object as any
        const orderId = paymentIntent.metadata.order_id
        
        if (orderId) {
          await supabaseService.completeOrder(orderId)
        }
        break
        
      case 'payment_intent.payment_failed':
        // Handle failed payment
        console.log('Payment failed:', event.data.object)
        break
        
      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return c.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return c.json({
      error: error instanceof Error ? error.message : 'Webhook processing failed',
    }, 500)
  }
})

// 404 handler
app.notFound((c) => {
  return c.json({
    success: false,
    error: 'Not Found',
    message: 'The requested endpoint does not exist',
  }, 404)
})

// Error handler
app.onError((err, c) => {
  console.error('Server error:', err)
  return c.json({
    success: false,
    error: 'Internal Server Error',
    message: err.message,
  }, 500)
})

// Start server
const port = parseInt(process.env.PORT || '3000')

console.log(`Starting PhotoBooth Pro Backend Server...`)
console.log(`Environment: ${process.env.NODE_ENV || 'development'}`)
console.log(`Port: ${port}`)

serve({
  fetch: app.fetch,
  port,
}, (info) => {
  console.log(`🚀 Server running at http://localhost:${info.port}`)
  console.log(`📸 PhotoBooth Pro Backend is ready!`)
})

export default app