# 🔧 Technical Implementation Guide

## Architecture Overview

This PhotoBooth app follows a hooks-first React Native architecture with external integrations for camera, payment, and delivery services.

### Core Dependencies
```json
{
  "dependencies": {
    "@react-navigation/native": "^6.x",
    "@react-navigation/stack": "^6.x", 
    "@tanstack/react-query": "^5.x",
    "react-native-vision-camera": "^3.x",
    "react-native-linear-gradient": "^2.x",
    "react-native-svg": "^13.x",
    "@stripe/stripe-react-native": "^0.x",
    "react-native-image-picker": "^7.x",
    "expo": "~49.0",
    "expo-camera": "~13.x",
    "expo-file-system": "~15.x"
  },
  "devDependencies": {
    "vitest": "^0.x",
    "detox": "^20.x",
    "msw": "^1.x",
    "@testing-library/react-native": "^12.x"
  }
}
```

## Implementation Patterns

### 1. Screen Component Structure
```typescript
// src/screens/LayoutSelectionScreen.tsx
import { useLayouts, useNavigation, useConfig } from '../hooks'
import { Header, LayoutCard, PrimaryButton } from '../components'

export const LayoutSelectionScreen = () => {
  // 1. Data hooks first
  const { data: layouts, isLoading } = useLayouts()
  const { priceMap } = useConfig()
  
  // 2. Navigation and routing
  const navigation = useNavigation()
  const route = useRoute()
  
  // 3. Local state
  const [selectedLayout, setSelectedLayout] = useState(null)
  
  // 4. Computed values
  const totalPrice = useMemo(() => 
    selectedLayout ? priceMap[selectedLayout.id] : 0
  , [selectedLayout, priceMap])
  
  // 5. Event handlers
  const handleContinue = useCallback(() => {
    navigation.navigate('Camera', { layout: selectedLayout })
  }, [selectedLayout, navigation])
  
  // 6. Render
  if (isLoading) return <LoadingScreen />
  
  return (
    <SafeAreaView style={styles.container}>
      <Header title="Choose Your Layout" showBack />
      
      <FlatList
        data={layouts}
        renderItem={({ item }) => (
          <LayoutCard
            layout={item}
            price={priceMap[item.id]}
            selected={selectedLayout?.id === item.id}
            onSelect={setSelectedLayout}
          />
        )}
        numColumns={3}
        contentContainerStyle={styles.grid}
      />
      
      <BottomBar>
        <PrimaryButton
          title={`CONTINUE - $${totalPrice.toFixed(2)}`}
          onPress={handleContinue}
          disabled={!selectedLayout}
        />
      </BottomBar>
    </SafeAreaView>
  )
}
```

### 2. Custom Hook Patterns
```typescript
// src/hooks/api/useLayouts.ts
export const useLayouts = () => {
  return useQuery({
    queryKey: ['layouts'],
    queryFn: async () => {
      const { data } = await supabase
        .from('layouts')
        .select('*')
        .eq('enabled', true)
        .order('display_order')
      return data
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// src/hooks/business/useCameraCapture.ts
export const useCameraCapture = (layout: Layout) => {
  const [currentShot, setCurrentShot] = useState(1)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [countdown, setCountdown] = useState(0)
  const { mutateAsync: savePhoto } = useSavePhoto()
  
  const capturePhoto = useCallback(async () => {
    if (countdown > 0) return
    
    // Start countdown
    setCountdown(3)
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          // Actual capture logic
          return 0
        }
        return prev - 1
      })
    }, 1000)
    
    // Capture after countdown
    setTimeout(async () => {
      const photo = await camera.current?.takePhoto()
      const savedPhoto = await savePhoto(photo)
      
      setPhotos(prev => [...prev, savedPhoto])
      setCurrentShot(prev => prev + 1)
    }, 3000)
  }, [countdown, savePhoto])
  
  const retakePhoto = useCallback(() => {
    if (photos.length === 0) return
    
    setPhotos(prev => prev.slice(0, -1))
    setCurrentShot(prev => prev - 1)
  }, [photos])
  
  return {
    currentShot,
    photos,
    countdown,
    capturePhoto,
    retakePhoto,
    isComplete: photos.length === layout.shotCount
  }
}
```

### 3. Integration Components

#### External Camera Integration
```typescript
// src/components/camera/ExternalCameraManager.tsx
import { VisionCamera } from 'react-native-vision-camera'

export const ExternalCameraManager = ({ onPhotoCapture }: Props) => {
  const [device, setDevice] = useState(null)
  const camera = useRef<Camera>(null)
  
  // Detect external UVC camera (Canon R100)
  useEffect(() => {
    const detectExternalCamera = async () => {
      const devices = await Camera.getAvailableCameraDevices()
      const externalDevice = devices.find(d => 
        d.position === 'external' || d.name.includes('Canon')
      )
      setDevice(externalDevice)
    }
    
    detectExternalCamera()
  }, [])
  
  const capturePhoto = useCallback(async () => {
    if (!camera.current) return null
    
    try {
      const photo = await camera.current.takePhoto({
        quality: 100,
        skipMetadata: false,
        enableAutoRedEyeReduction: true
      })
      
      // Process and save photo
      const processedPhoto = await processPhoto(photo)
      onPhotoCapture(processedPhoto)
      
      return processedPhoto
    } catch (error) {
      console.error('Photo capture failed:', error)
      throw error
    }
  }, [onPhotoCapture])
  
  if (!device) {
    return <ExternalCameraPrompt />
  }
  
  return (
    <View style={styles.container}>
      <Camera
        ref={camera}
        device={device}
        isActive={true}
        photo={true}
        style={styles.camera}
      />
      
      <TouchableOpacity
        style={styles.captureButton}
        onPress={capturePhoto}
      >
        <Text style={styles.captureText}>CAPTURE</Text>
      </TouchableOpacity>
    </View>
  )
}
```

#### Payment Integration
```typescript
// src/components/payment/StripePaymentManager.tsx
import { useStripe } from '@stripe/stripe-react-native'

export const StripePaymentManager = ({ amount, onSuccess, onError }: Props) => {
  const { initPaymentSheet, presentPaymentSheet } = useStripe()
  const [isProcessing, setIsProcessing] = useState(false)
  
  const initializePayment = useCallback(async () => {
    try {
      // Create payment intent on backend
      const { client_secret } = await createPaymentIntent({
        amount: amount * 100, // Convert to cents
        currency: 'usd'
      })
      
      // Initialize payment sheet
      const { error } = await initPaymentSheet({
        merchantDisplayName: 'PhotoBooth Pro',
        paymentIntentClientSecret: client_secret,
        defaultBillingDetails: {
          name: 'PhotoBooth Customer'
        }
      })
      
      if (error) throw error
    } catch (error) {
      onError(error)
    }
  }, [amount, initPaymentSheet])
  
  const processPayment = useCallback(async () => {
    setIsProcessing(true)
    
    try {
      const { error } = await presentPaymentSheet()
      
      if (error) {
        throw error
      } else {
        onSuccess()
      }
    } catch (error) {
      onError(error)
    } finally {
      setIsProcessing(false)
    }
  }, [presentPaymentSheet, onSuccess, onError])
  
  useEffect(() => {
    initializePayment()
  }, [initializePayment])
  
  return (
    <View style={styles.container}>
      <PrimaryButton
        title={isProcessing ? 'Processing...' : `Pay $${amount.toFixed(2)}`}
        onPress={processPayment}
        disabled={isProcessing}
        loading={isProcessing}
      />
    </View>
  )
}
```

### 4. Data Layer Integration

#### Supabase Configuration
```typescript
// src/services/supabase.ts
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface Database {
  public: {
    Tables: {
      sessions: {
        Row: {
          id: string
          created_at: string
          layout_id: string
          template_id?: string
          status: 'active' | 'completed' | 'abandoned'
          total_amount: number
        }
        Insert: Omit<Database['public']['Tables']['sessions']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['sessions']['Insert']>
      }
      photos: {
        Row: {
          id: string
          session_id: string
          shot_number: number
          file_url: string
          processed_url?: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['photos']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['photos']['Insert']>
      }
      orders: {
        Row: {
          id: string
          session_id: string
          product_type: 'print' | 'digital' | 'both'
          quantity: number
          total_amount: number
          payment_status: 'pending' | 'completed' | 'failed'
          delivery_status: 'pending' | 'sent' | 'failed'
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['orders']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['orders']['Insert']>
      }
    }
  }
}
```

#### MSW Mocks for Testing
```typescript
// src/services/mocks/handlers.ts
import { http, HttpResponse } from 'msw'

export const handlers = [
  // Layouts
  http.get('/api/layouts', () => {
    return HttpResponse.json([
      {
        id: '2x6-strip',
        name: '2×6 Strip',
        shotCount: 4,
        dimensions: { width: 300, height: 600 },
        price: 12.99
      },
      {
        id: '4x6-single',
        name: '4×6 Single',
        shotCount: 1,
        dimensions: { width: 400, height: 600 },
        price: 8.99
      }
    ])
  }),
  
  // Session creation
  http.post('/api/sessions', async ({ request }) => {
    const body = await request.json()
    return HttpResponse.json({
      id: 'session-123',
      ...body,
      created_at: new Date().toISOString()
    })
  }),
  
  // Photo upload
  http.post('/api/photos', () => {
    return HttpResponse.json({
      id: 'photo-123',
      url: 'https://example.com/photo.jpg',
      processed_url: 'https://example.com/processed.jpg'
    })
  }),
  
  // Payment processing
  http.post('/api/payment-intent', () => {
    return HttpResponse.json({
      client_secret: 'pi_test_1234567890_secret_abc123'
    })
  }),
  
  // Delivery services
  http.post('/api/deliver/email', () => {
    return HttpResponse.json({ status: 'sent' })
  }),
  
  http.post('/api/deliver/sms', () => {
    return HttpResponse.json({ status: 'sent' })
  })
]
```

### 5. Testing Strategy

#### Unit Tests
```typescript
// src/hooks/__tests__/useCameraCapture.test.ts
import { renderHook, act } from '@testing-library/react-native'
import { useCameraCapture } from '../useCameraCapture'

describe('useCameraCapture', () => {
  const mockLayout = {
    id: '2x6-strip',
    shotCount: 4
  }
  
  it('should handle photo capture flow', async () => {
    const { result } = renderHook(() => useCameraCapture(mockLayout))
    
    expect(result.current.currentShot).toBe(1)
    expect(result.current.photos).toHaveLength(0)
    
    // Start capture
    act(() => {
      result.current.capturePhoto()
    })
    
    expect(result.current.countdown).toBe(3)
    
    // Wait for countdown and capture
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 3100))
    })
    
    expect(result.current.photos).toHaveLength(1)
    expect(result.current.currentShot).toBe(2)
  })
  
  it('should handle retake functionality', () => {
    const { result } = renderHook(() => useCameraCapture(mockLayout))
    
    // Add some photos first
    act(() => {
      result.current.capturePhoto()
    })
    
    expect(result.current.photos).toHaveLength(1)
    
    // Retake last photo
    act(() => {
      result.current.retakePhoto()
    })
    
    expect(result.current.photos).toHaveLength(0)
    expect(result.current.currentShot).toBe(1)
  })
})
```

#### E2E Tests
```typescript
// e2e/photoboothFlow.e2e.ts
import { device, element, by, expect } from 'detox'

describe('PhotoBooth Flow', () => {
  beforeEach(async () => {
    await device.reloadReactNative()
  })
  
  it('should complete full photo session', async () => {
    // Start from attract screen
    await expect(element(by.id('attract-screen'))).toBeVisible()
    
    // Tap to start
    await element(by.id('tap-to-start')).tap()
    
    // Select layout
    await expect(element(by.id('layout-selection'))).toBeVisible()
    await element(by.id('layout-2x6-strip')).tap()
    await element(by.id('continue-button')).tap()
    
    // Camera capture
    await expect(element(by.id('camera-screen'))).toBeVisible()
    
    // Take photos
    for (let i = 0; i < 4; i++) {
      await element(by.id('capture-button')).tap()
      await waitFor(element(by.id('countdown')))
        .not.toBeVisible()
        .withTimeout(5000)
    }
    
    // Preview and template selection
    await expect(element(by.id('preview-screen'))).toBeVisible()
    await element(by.id('template-holiday')).tap()
    await element(by.id('continue-button')).tap()
    
    // Product selection
    await expect(element(by.id('product-selection'))).toBeVisible()
    await element(by.id('print-option')).tap()
    await element(by.id('checkout-button')).tap()
    
    // Payment
    await expect(element(by.id('payment-screen'))).toBeVisible()
    await element(by.id('demo-payment')).tap()
    
    // Success
    await expect(element(by.id('success-screen'))).toBeVisible()
    await expect(element(by.text('Thank You!'))).toBeVisible()
  })
})
```

## Performance Considerations

### Image Processing
```typescript
// src/utils/imageProcessing.ts
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator'

export const processPhoto = async (uri: string) => {
  // Resize for consistent output
  const processed = await manipulateAsync(
    uri,
    [
      { resize: { width: 1200 } }, // Maintain aspect ratio
      { compress: 0.8 }
    ],
    { 
      compress: 0.8,
      format: SaveFormat.JPEG 
    }
  )
  
  return processed
}

export const applyTemplate = async (photoUri: string, templateUri: string) => {
  // Composite template over photo
  // Implementation depends on image library choice
}
```

### Memory Management
```typescript
// src/hooks/utils/useMemoryManagement.ts
export const useMemoryManagement = () => {
  useEffect(() => {
    const cleanup = () => {
      // Clear image cache
      Image.getSize.clearCache?.()
      
      // Clear React Query cache for large data
      queryClient.clear()
    }
    
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        cleanup()
      }
    })
    
    return () => subscription?.remove()
  }, [])
}
```

This technical implementation guide provides:
- **Clear architectural patterns** following the copilot instructions
- **Integration examples** for external hardware and services
- **Testing strategies** for reliability
- **Performance considerations** for iPad deployment
- **Real-world code examples** that can be directly implemented