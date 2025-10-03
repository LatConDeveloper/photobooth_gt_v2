export type RootStackParamList = {
  Attract: undefined
  LayoutSelection: undefined
  CameraCapture: {
    layout: LayoutOption
  }
  PhotoPreview: {
    layout: LayoutOption
    photos: PhotoData[]
  }
  TemplateBranding: {
    layout: LayoutOption
    photos: PhotoData[]
  }
  DeliveryPayment: {
    layout: LayoutOption
    photos: PhotoData[]
    template?: TemplateOption
    branding?: BrandingData
  }
  Success: {
    orderData: OrderData
  }
  Admin: undefined
  PinEntry: {
    onSuccess: () => void
  }
}

export interface LayoutOption {
  id: string
  name: string
  type: '1-up' | '2x2' | 'strip' | 'boomerang'
  shotCount: number
  price: number
  dimensions: {
    width: number
    height: number
  }
}

export interface PhotoData {
  id: string
  uri: string
  timestamp: number
  shotNumber: number
}

export interface TemplateOption {
  id: string
  name: string
  previewUrl: string
  overlayUrl: string
  category: 'holiday' | 'wedding' | 'corporate' | 'fun'
}

export interface BrandingData {
  logoUrl?: string
  primaryColor?: string
  secondaryColor?: string
  companyName?: string
}

export interface OrderData {
  id: string
  sessionId: string
  layout: LayoutOption
  photos: PhotoData[]
  template?: TemplateOption
  branding?: BrandingData
  deliveryMethod: DeliveryMethod
  paymentMethod: PaymentMethod
  totalAmount: number
  status: 'pending' | 'processing' | 'completed' | 'failed'
  createdAt: string
}

export interface DeliveryMethod {
  type: 'email' | 'sms' | 'print' | 'qr'
  destination?: string // email address or phone number
  includeQR?: boolean
}

export interface PaymentMethod {
  type: 'apple_pay' | 'card' | 'cash' | 'qr'
  amount: number
  currency: 'USD'
}