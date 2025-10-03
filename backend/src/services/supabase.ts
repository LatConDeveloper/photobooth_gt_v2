import { createClient, SupabaseClient } from '@supabase/supabase-js'
import type { Session, Photo, Order, Layout, Template, AdminConfig } from '@/types'

export class SupabaseService {
  private client: SupabaseClient
  
  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL!
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
    
    this.client = createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
  }

  // Session methods
  async createSession(sessionData: Omit<Session, 'id' | 'started_at'>): Promise<Session> {
    const { data, error } = await this.client
      .from('sessions')
      .insert({
        ...sessionData,
        started_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) throw new Error(`Failed to create session: ${error.message}`)
    return data
  }

  async getSession(id: string): Promise<Session | null> {
    const { data, error } = await this.client
      .from('sessions')
      .select('*')
      .eq('id', id)
      .single()

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Failed to get session: ${error.message}`)
    }
    return data
  }

  async updateSession(id: string, updates: Partial<Session>): Promise<Session> {
    const { data, error } = await this.client
      .from('sessions')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw new Error(`Failed to update session: ${error.message}`)
    return data
  }

  async completeSession(id: string): Promise<Session> {
    return this.updateSession(id, {
      status: 'completed',
      completed_at: new Date().toISOString(),
    })
  }

  // Photo methods
  async createPhoto(photoData: Omit<Photo, 'id' | 'created_at'>): Promise<Photo> {
    const { data, error } = await this.client
      .from('photos')
      .insert({
        ...photoData,
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) throw new Error(`Failed to create photo: ${error.message}`)
    return data
  }

  async getPhoto(id: string): Promise<Photo | null> {
    const { data, error } = await this.client
      .from('photos')
      .select('*')
      .eq('id', id)
      .single()

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Failed to get photo: ${error.message}`)
    }
    return data
  }

  async getPhotosBySession(sessionId: string): Promise<Photo[]> {
    const { data, error } = await this.client
      .from('photos')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })

    if (error) throw new Error(`Failed to get photos: ${error.message}`)
    return data || []
  }

  async updatePhoto(id: string, updates: Partial<Photo>): Promise<Photo> {
    const { data, error } = await this.client
      .from('photos')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw new Error(`Failed to update photo: ${error.message}`)
    return data
  }

  // Order methods
  async createOrder(orderData: Omit<Order, 'id' | 'created_at'>): Promise<Order> {
    const { data, error } = await this.client
      .from('orders')
      .insert({
        ...orderData,
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) throw new Error(`Failed to create order: ${error.message}`)
    return data
  }

  async getOrder(id: string): Promise<Order | null> {
    const { data, error } = await this.client
      .from('orders')
      .select('*')
      .eq('id', id)
      .single()

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Failed to get order: ${error.message}`)
    }
    return data
  }

  async updateOrder(id: string, updates: Partial<Order>): Promise<Order> {
    const { data, error } = await this.client
      .from('orders')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw new Error(`Failed to update order: ${error.message}`)
    return data
  }

  async completeOrder(id: string): Promise<Order> {
    return this.updateOrder(id, {
      payment_status: 'completed',
      completed_at: new Date().toISOString(),
    })
  }

  // Layout methods
  async getLayouts(): Promise<Layout[]> {
    const { data, error } = await this.client
      .from('layouts')
      .select('*')
      .eq('enabled', true)
      .order('name')

    if (error) throw new Error(`Failed to get layouts: ${error.message}`)
    return data || []
  }

  async getLayout(id: string): Promise<Layout | null> {
    const { data, error } = await this.client
      .from('layouts')
      .select('*')
      .eq('id', id)
      .single()

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Failed to get layout: ${error.message}`)
    }
    return data
  }

  async updateLayout(id: string, updates: Partial<Layout>): Promise<Layout> {
    const { data, error } = await this.client
      .from('layouts')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw new Error(`Failed to update layout: ${error.message}`)
    return data
  }

  // Template methods
  async getTemplates(): Promise<Template[]> {
    const { data, error } = await this.client
      .from('templates')
      .select('*')
      .eq('enabled', true)
      .order('category', { ascending: true })
      .order('name', { ascending: true })

    if (error) throw new Error(`Failed to get templates: ${error.message}`)
    return data || []
  }

  async getTemplate(id: string): Promise<Template | null> {
    const { data, error } = await this.client
      .from('templates')
      .select('*')
      .eq('id', id)
      .single()

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Failed to get template: ${error.message}`)
    }
    return data
  }

  // Admin Configuration methods
  async getAdminConfig(): Promise<AdminConfig | null> {
    const { data, error } = await this.client
      .from('admin_config')
      .select('*')
      .eq('id', 'default')
      .single()

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Failed to get admin config: ${error.message}`)
    }
    return data
  }

  async updateAdminConfig(updates: Partial<AdminConfig>): Promise<AdminConfig> {
    const { data, error } = await this.client
      .from('admin_config')
      .upsert({
        id: 'default',
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) throw new Error(`Failed to update admin config: ${error.message}`)
    return data
  }

  // Analytics methods
  async getSessionStats(startDate?: string, endDate?: string) {
    let query = this.client
      .from('sessions')
      .select('*')

    if (startDate) {
      query = query.gte('started_at', startDate)
    }
    if (endDate) {
      query = query.lte('started_at', endDate)
    }

    const { data, error } = await query

    if (error) throw new Error(`Failed to get session stats: ${error.message}`)
    return data || []
  }

  async getRevenueStats(startDate?: string, endDate?: string) {
    let query = this.client
      .from('orders')
      .select('total_amount, created_at, payment_status')
      .eq('payment_status', 'completed')

    if (startDate) {
      query = query.gte('created_at', startDate)
    }
    if (endDate) {
      query = query.lte('created_at', endDate)
    }

    const { data, error } = await query

    if (error) throw new Error(`Failed to get revenue stats: ${error.message}`)
    return data || []
  }
}

export const supabaseService = new SupabaseService()