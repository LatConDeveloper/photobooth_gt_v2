-- PhotoBooth Pro Database Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Sessions table
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mode TEXT NOT NULL CHECK (mode IN ('coin-op', 'rental', 'free-play', 'digital-only')),
  device_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Photos table
CREATE TABLE photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  layout_id TEXT NOT NULL,
  original_url TEXT NOT NULL,
  processed_url TEXT,
  thumbnail_url TEXT,
  template_id TEXT,
  branding_data JSONB,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  photo_ids UUID[] NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  print_quantity INTEGER NOT NULL DEFAULT 0,
  digital_delivery BOOLEAN NOT NULL DEFAULT true,
  delivery_methods TEXT[] NOT NULL DEFAULT '{}',
  delivery_data JSONB,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')),
  payment_intent_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Layouts table
CREATE TABLE layouts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('1-up', '2x2', 'strip', 'boomerang')),
  shot_count INTEGER NOT NULL CHECK (shot_count >= 1 AND shot_count <= 6),
  dimensions JSONB NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  print_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Templates table
CREATE TABLE templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  thumbnail_url TEXT NOT NULL,
  template_url TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admin configuration table
CREATE TABLE admin_config (
  id TEXT PRIMARY KEY DEFAULT 'default',
  mode TEXT NOT NULL DEFAULT 'coin-op' CHECK (mode IN ('coin-op', 'rental', 'free-play', 'digital-only')),
  pricing JSONB NOT NULL DEFAULT '{"photo_price": 5.00, "print_price": 10.00}',
  services JSONB NOT NULL DEFAULT '{"printing_enabled": true, "digital_delivery_enabled": true, "payment_required": true}',
  hardware JSONB NOT NULL DEFAULT '{"camera_enabled": true, "printer_enabled": true, "external_camera_enabled": false}',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_by TEXT NOT NULL DEFAULT 'system'
);

-- Indexes for better performance
CREATE INDEX idx_sessions_device_id ON sessions(device_id);
CREATE INDEX idx_sessions_status ON sessions(status);
CREATE INDEX idx_sessions_started_at ON sessions(started_at);

CREATE INDEX idx_photos_session_id ON photos(session_id);
CREATE INDEX idx_photos_layout_id ON photos(layout_id);
CREATE INDEX idx_photos_created_at ON photos(created_at);

CREATE INDEX idx_orders_session_id ON orders(session_id);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_created_at ON orders(created_at);

CREATE INDEX idx_layouts_enabled ON layouts(enabled);
CREATE INDEX idx_templates_enabled ON templates(enabled);
CREATE INDEX idx_templates_category ON templates(category);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_sessions_updated_at BEFORE UPDATE ON sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_layouts_updated_at BEFORE UPDATE ON layouts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_templates_updated_at BEFORE UPDATE ON templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_admin_config_updated_at BEFORE UPDATE ON admin_config FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default layouts
INSERT INTO layouts (id, name, type, shot_count, dimensions, price, print_price) VALUES
('single', 'Single Photo', '1-up', 1, '{"width": 1080, "height": 1080}', 5.00, 8.00),
('strip', 'Photo Strip', 'strip', 4, '{"width": 400, "height": 1800}', 8.00, 12.00),
('quad', '2x2 Grid', '2x2', 4, '{"width": 1080, "height": 1080}', 10.00, 15.00),
('boomerang', 'Boomerang', 'boomerang', 1, '{"width": 720, "height": 720}', 6.00, 10.00);

-- Insert default templates
INSERT INTO templates (id, name, category, thumbnail_url, template_url) VALUES
('vintage', 'Vintage', 'Filters', 'https://example.com/thumbnails/vintage.jpg', 'https://example.com/templates/vintage.json'),
('bw', 'Black & White', 'Filters', 'https://example.com/thumbnails/bw.jpg', 'https://example.com/templates/bw.json'),
('sepia', 'Sepia', 'Filters', 'https://example.com/thumbnails/sepia.jpg', 'https://example.com/templates/sepia.json'),
('vibrant', 'Vibrant', 'Filters', 'https://example.com/thumbnails/vibrant.jpg', 'https://example.com/templates/vibrant.json'),
('party', 'Party Frame', 'Frames', 'https://example.com/thumbnails/party.jpg', 'https://example.com/templates/party.json'),
('wedding', 'Wedding Frame', 'Frames', 'https://example.com/thumbnails/wedding.jpg', 'https://example.com/templates/wedding.json');

-- Insert default admin configuration
INSERT INTO admin_config (id, mode, pricing, services, hardware, updated_by) VALUES
('default', 'coin-op', 
 '{"photo_price": 5.00, "print_price": 10.00}',
 '{"printing_enabled": true, "digital_delivery_enabled": true, "payment_required": true}',
 '{"camera_enabled": true, "printer_enabled": true, "external_camera_enabled": false}',
 'system');

-- Row Level Security (RLS) policies
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE layouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_config ENABLE ROW LEVEL SECURITY;

-- Allow public read access to layouts and templates
CREATE POLICY "Public read layouts" ON layouts FOR SELECT USING (enabled = true);
CREATE POLICY "Public read templates" ON templates FOR SELECT USING (enabled = true);

-- Allow service role full access to all tables
CREATE POLICY "Service role all access sessions" ON sessions FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role all access photos" ON photos FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role all access orders" ON orders FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role all access layouts" ON layouts FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role all access templates" ON templates FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role all access admin_config" ON admin_config FOR ALL USING (auth.role() = 'service_role');

-- Create storage bucket for photos
INSERT INTO storage.buckets (id, name, public) VALUES ('photos', 'photos', true);

-- Storage policies for photos bucket
CREATE POLICY "Public read photos" ON storage.objects FOR SELECT USING (bucket_id = 'photos');
CREATE POLICY "Service role all access photos storage" ON storage.objects FOR ALL USING (auth.role() = 'service_role' AND bucket_id = 'photos');