import { z } from 'zod'

// Session Types
export const SessionSchema = z.object({
  id: z.string().uuid(),
  mode: z.enum(['coin-op', 'rental', 'free-play', 'digital-only']),
  started_at: z.string().datetime(),
  completed_at: z.string().datetime().optional(),
  status: z.enum(['active', 'completed', 'cancelled']),
  device_id: z.string(),
  metadata: z.record(z.any()).optional(),
})

export type Session = z.infer<typeof SessionSchema>

// Photo Types
export const PhotoSchema = z.object({
  id: z.string().uuid(),
  session_id: z.string().uuid(),
  layout_id: z.string(),
  original_url: z.string().url(),
  processed_url: z.string().url().optional(),
  thumbnail_url: z.string().url().optional(),
  template_id: z.string().optional(),
  branding_data: z.record(z.any()).optional(),
  created_at: z.string().datetime(),
  metadata: z.record(z.any()).optional(),
})

export type Photo = z.infer<typeof PhotoSchema>

// Order Types
export const OrderSchema = z.object({
  id: z.string().uuid(),
  session_id: z.string().uuid(),
  photo_ids: z.array(z.string().uuid()),
  total_amount: z.number().min(0),
  print_quantity: z.number().min(0).default(0),
  digital_delivery: z.boolean().default(true),
  delivery_methods: z.array(z.enum(['email', 'sms', 'qr', 'airdrop'])),
  delivery_data: z.object({
    email: z.string().email().optional(),
    phone: z.string().optional(),
    qr_code: z.string().optional(),
  }).optional(),
  payment_status: z.enum(['pending', 'completed', 'failed', 'refunded']),
  payment_intent_id: z.string().optional(),
  created_at: z.string().datetime(),
  completed_at: z.string().datetime().optional(),
})

export type Order = z.infer<typeof OrderSchema>

// Layout Types
export const LayoutSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['1-up', '2x2', 'strip', 'boomerang']),
  shot_count: z.number().min(1).max(6),
  dimensions: z.object({
    width: z.number(),
    height: z.number(),
  }),
  enabled: z.boolean().default(true),
  price: z.number().min(0),
  print_price: z.number().min(0),
  metadata: z.record(z.any()).optional(),
})

export type Layout = z.infer<typeof LayoutSchema>

// Template Types
export const TemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  thumbnail_url: z.string().url(),
  template_url: z.string().url(),
  enabled: z.boolean().default(true),
  metadata: z.record(z.any()).optional(),
})

export type Template = z.infer<typeof TemplateSchema>

// Admin Configuration Types
export const AdminConfigSchema = z.object({
  id: z.string().default('default'),
  mode: z.enum(['coin-op', 'rental', 'free-play', 'digital-only']),
  pricing: z.object({
    photo_price: z.number().min(0),
    print_price: z.number().min(0),
  }),
  services: z.object({
    printing_enabled: z.boolean(),
    digital_delivery_enabled: z.boolean(),
    payment_required: z.boolean(),
  }),
  hardware: z.object({
    camera_enabled: z.boolean(),
    printer_enabled: z.boolean(),
    external_camera_enabled: z.boolean(),
  }),
  updated_at: z.string().datetime(),
  updated_by: z.string(),
})

export type AdminConfig = z.infer<typeof AdminConfigSchema>

// System Status Types
export const SystemStatusSchema = z.object({
  camera: z.enum(['connected', 'disconnected', 'error']),
  printer: z.enum(['connected', 'disconnected', 'error', 'low_paper', 'low_ink']),
  payment: z.enum(['ready', 'offline', 'error']),
  storage: z.enum(['online', 'offline', 'low_space']),
  last_updated: z.string().datetime(),
})

export type SystemStatus = z.infer<typeof SystemStatusSchema>

// API Response Types
export const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional(),
  message: z.string().optional(),
})

export type ApiResponse<T = any> = {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// Request validation schemas
export const CreateSessionSchema = z.object({
  mode: z.enum(['coin-op', 'rental', 'free-play', 'digital-only']),
  device_id: z.string(),
  metadata: z.record(z.any()).optional(),
})

export const UploadPhotoSchema = z.object({
  session_id: z.string().uuid(),
  layout_id: z.string(),
  template_id: z.string().optional(),
  branding_data: z.record(z.any()).optional(),
})

export const CreateOrderSchema = z.object({
  session_id: z.string().uuid(),
  photo_ids: z.array(z.string().uuid()),
  print_quantity: z.number().min(0).default(0),
  digital_delivery: z.boolean().default(true),
  delivery_methods: z.array(z.enum(['email', 'sms', 'qr', 'airdrop'])),
  delivery_data: z.object({
    email: z.string().email().optional(),
    phone: z.string().optional(),
  }).optional(),
})

export const UpdateAdminConfigSchema = z.object({
  mode: z.enum(['coin-op', 'rental', 'free-play', 'digital-only']).optional(),
  pricing: z.object({
    photo_price: z.number().min(0).optional(),
    print_price: z.number().min(0).optional(),
  }).optional(),
  services: z.object({
    printing_enabled: z.boolean().optional(),
    digital_delivery_enabled: z.boolean().optional(),
    payment_required: z.boolean().optional(),
  }).optional(),
  hardware: z.object({
    camera_enabled: z.boolean().optional(),
    printer_enabled: z.boolean().optional(),
    external_camera_enabled: z.boolean().optional(),
  }).optional(),
})

// Auth Types
export const AdminAuthSchema = z.object({
  pin: z.string().length(4),
})

export type AdminAuth = z.infer<typeof AdminAuthSchema>