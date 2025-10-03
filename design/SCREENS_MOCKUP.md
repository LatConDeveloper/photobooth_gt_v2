# 📸 PhotoBooth App - UI/UX Design Mockups

## Design System Overview

### Colors
```typescript
export const colors = {
  primary: '#4F46E5',      // Indigo
  secondary: '#8B5CF6',    // Purple  
  gradient: 'linear-gradient(135deg, #4F46E5 0%, #8B5CF6 100%)',
  success: '#10B981',      // Emerald
  warning: '#F59E0B',      // Amber
  error: '#EF4444',        // Red
  background: '#FFFFFF',   // White
  surface: '#F8FAFC',      // Slate 50
  border: '#E2E8F0',       // Slate 200
  text: {
    primary: '#0F172A',    // Slate 900
    secondary: '#64748B',  // Slate 500
    light: '#94A3B8',      // Slate 400
    white: '#FFFFFF'
  }
}
```

### Typography
```typescript
export const typography = {
  hero: { fontSize: 48, fontWeight: '700', lineHeight: 56 },      // iPad headers
  title: { fontSize: 32, fontWeight: '600', lineHeight: 40 },    // Screen titles
  headline: { fontSize: 24, fontWeight: '600', lineHeight: 32 }, // Section headers
  body: { fontSize: 18, fontWeight: '400', lineHeight: 26 },     // Main text
  caption: { fontSize: 16, fontWeight: '500', lineHeight: 24 },  // Labels/buttons
  small: { fontSize: 14, fontWeight: '400', lineHeight: 20 }     // Helper text
}
```

### Layout
- Touch targets: minimum 44×44 pt
- Padding: 16pt base, 24pt for screens, 32pt for major sections
- Border radius: 12pt for cards, 8pt for buttons, 16pt for major containers
- iPad Portrait: 768×1024 pt safe area

---

## Screen 1: Attract Screen

### Purpose
Draw users in with engaging content and simple CTA.

### Layout
```
┌─────────────────────────────────────────────────────────────┐
│                         Status Bar                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                    [BRAND LOGO/VIDEO]                      │
│                         720×400                            │
│                                                             │
│                    Welcome to Our Event!                   │
│                      (Hero Typography)                     │
│                                                             │
│               Capture memories that last forever           │
│                    (Body Typography)                       │
│                                                             │
│           ┌─────────────────────────────────────┐          │
│           │                                     │          │
│           │            TAP TO START             │          │
│           │         (Caption Typography)        │          │
│           │                                     │          │
│           └─────────────────────────────────────┘          │
│                        480×80 pt                           │
│                                                             │
│                                                             │
│        [Hidden Admin Access: 5 taps bottom-right]          │
└─────────────────────────────────────────────────────────────┘
```

### React Native Component Structure
```typescript
// src/screens/AttractScreen.tsx
export const AttractScreen = () => {
  const { attractConfig } = useAttractConfig()
  const navigation = useNavigation()
  
  return (
    <LinearGradient colors={['#4F46E5', '#8B5CF6']} style={styles.container}>
      <TouchableOpacity 
        style={styles.fullScreenTap}
        onPress={() => navigation.navigate('LayoutSelection')}
        activeOpacity={1}
      >
        <View style={styles.content}>
          <AttractMedia source={attractConfig.mediaUrl} />
          <Text style={styles.heroText}>{attractConfig.title}</Text>
          <Text style={styles.bodyText}>{attractConfig.subtitle}</Text>
          <View style={styles.ctaButton}>
            <Text style={styles.ctaText}>TAP TO START</Text>
          </View>
        </View>
      </TouchableOpacity>
      <AdminAccessDetector />
    </LinearGradient>
  )
}
```

---

## Screen 2: Layout Selection

### Purpose
Choose photo layout with clear pricing display.

### Layout
```
┌─────────────────────────────────────────────────────────────┐
│  ← Back              Choose Your Layout          Admin ⚙️   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐     │
│  │   [2×6 STRIP]    │   [4×6 SINGLE]   │   [COLLAGE]  │     │
│  │      □□□□      │  │       □       │  │    □ □    │     │
│  │      □□□□      │  │               │  │     □      │     │
│  │               │  │               │  │    □ □    │     │
│  │   $12.99      │  │    $8.99      │  │   $15.99   │     │
│  │   4 Photos    │  │   1 Photo     │  │   4 Photos │     │
│  └─────────────┘    └─────────────┘    └─────────────┘     │
│      200×280pt           200×280pt          200×280pt       │
│                                                             │
│                                                             │
│                 ┌─────────────────────┐                    │
│                 │     CONTINUE        │                    │
│                 │      $12.99         │                    │
│                 └─────────────────────┐                    │
│                       320×60pt                             │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### React Native Component
```typescript
// src/screens/LayoutSelectionScreen.tsx
export const LayoutSelectionScreen = () => {
  const { layouts } = useLayouts()
  const [selectedLayout, setSelectedLayout] = useState(layouts[0])
  
  return (
    <SafeAreaView style={styles.container}>
      <Header title="Choose Your Layout" showBack showAdmin />
      
      <ScrollView contentContainerStyle={styles.layoutGrid}>
        {layouts.map((layout) => (
          <LayoutCard
            key={layout.id}
            layout={layout}
            selected={selectedLayout.id === layout.id}
            onSelect={setSelectedLayout}
          />
        ))}
      </ScrollView>
      
      <View style={styles.bottomBar}>
        <PrimaryButton
          title={`CONTINUE - $${selectedLayout.price}`}
          onPress={() => navigation.navigate('Camera', { layout: selectedLayout })}
        />
      </View>
    </SafeAreaView>
  )
}
```

---

## Screen 3: Camera Capture

### Purpose
Take photos with countdown, external camera support, and retake option.

### Layout
```
┌─────────────────────────────────────────────────────────────┐
│  ← Back    Photo 1 of 4    [Camera Status] [Printer ●]     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│              ┌─────────────────────────────┐               │
│              │                             │               │
│              │                             │               │
│              │        CAMERA PREVIEW       │               │
│              │         640×480pt           │               │
│              │                             │               │
│              │            [3]              │ ← Countdown   │
│              │                             │               │
│              └─────────────────────────────┘               │
│                                                             │
│                                                             │
│      ┌─────────────┐              ┌─────────────┐          │
│      │   RETAKE    │              │   CAPTURE   │          │
│      │   LAST      │              │             │          │
│      └─────────────┘              └─────────────┘          │
│        160×60pt                      160×60pt              │
│                                                             │
│  [●●●○] Progress                                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### React Native Component
```typescript
// src/screens/CameraScreen.tsx
export const CameraScreen = () => {
  const { layout } = useRoute().params
  const { capturePhoto, retakePhoto, countdown } = useCameraCapture(layout)
  const { cameraMode } = useCameraConfig()
  
  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title={`Photo ${currentShot} of ${layout.shotCount}`}
        showBack
        rightContent={<StatusIndicators />}
      />
      
      <View style={styles.cameraContainer}>
        {cameraMode === 'external' ? (
          <ExternalCameraPreview />
        ) : (
          <VisionCameraView style={styles.camera} />
        )}
        
        {countdown > 0 && (
          <CountdownOverlay count={countdown} />
        )}
      </View>
      
      <View style={styles.controls}>
        <SecondaryButton
          title="RETAKE LAST"
          onPress={retakePhoto}
          disabled={currentShot === 1}
        />
        
        <PrimaryButton
          title="CAPTURE"
          onPress={capturePhoto}
          size="large"
        />
      </View>
      
      <ProgressIndicator current={currentShot} total={layout.shotCount} />
    </SafeAreaView>
  )
}
```

---

## Screen 4: Photo Preview & Template Selection

### Purpose
Review captured photos and apply templates/filters.

### Layout
```
┌─────────────────────────────────────────────────────────────┐
│  ← Back              Preview & Style                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│              ┌─────────────────────────────┐               │
│              │                             │               │
│              │      LAYOUT PREVIEW         │               │
│              │        480×640pt            │               │
│              │    [Applied Template]       │               │
│              │                             │               │
│              └─────────────────────────────┘               │
│                                                             │
│  Templates:                                                 │
│  ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐                  │
│  │ None  │ │Holiday│ │Wedding│ │ Fun   │                  │
│  └───────┘ └───────┘ └───────┘ └───────┘                  │
│                                                             │
│  Filters:                                                   │
│  ┌───────┐ ┌───────┐ ┌───────┐                             │
│  │ B&W   │ │ Sepia │ │ Glam  │                             │
│  └───────┘ └───────┘ └───────┘                             │
│                                                             │
│                 ┌─────────────────────┐                    │
│                 │     CONTINUE        │                    │
│                 └─────────────────────┘                    │
└─────────────────────────────────────────────────────────────┘
```

### React Native Component
```typescript
// src/screens/PreviewScreen.tsx
export const PreviewScreen = () => {
  const { photos, layout } = useRoute().params
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [selectedFilter, setSelectedFilter] = useState('none')
  const { templates } = useTemplates(layout.id)
  
  return (
    <SafeAreaView style={styles.container}>
      <Header title="Preview & Style" showBack />
      
      <View style={styles.previewContainer}>
        <PhotoLayoutPreview
          photos={photos}
          layout={layout}
          template={selectedTemplate}
          filter={selectedFilter}
        />
      </View>
      
      <ScrollView horizontal style={styles.templatesRow}>
        <TemplateSelector
          templates={templates}
          selected={selectedTemplate}
          onSelect={setSelectedTemplate}
        />
      </ScrollView>
      
      <ScrollView horizontal style={styles.filtersRow}>
        <FilterSelector
          selected={selectedFilter}
          onSelect={setSelectedFilter}
        />
      </ScrollView>
      
      <View style={styles.bottomBar}>
        <PrimaryButton
          title="CONTINUE"
          onPress={() => navigation.navigate('ProductSelection')}
        />
      </View>
    </SafeAreaView>
  )
}
```

---

## Screen 5: Product Selection & Delivery

### Purpose
Choose between print and digital delivery with upsells.

### Layout
```
┌─────────────────────────────────────────────────────────────┐
│  ← Back              Choose Products                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐│
│  │                    PRINT OPTIONS                        ││
│  │  ┌─────────────┐    ┌─────────────┐                    ││
│  │  │   2×6 STRIP │    │  4×6 SINGLE │                    ││
│  │  │   1x $12.99 │    │   1x $8.99  │                    ││
│  │  │     [+ -]   │    │    [+ -]    │                    ││
│  │  └─────────────┘    └─────────────┘                    ││
│  │                                                         ││
│  │  📧 Digital copy included FREE with any print          ││
│  └─────────────────────────────────────────────────────────┘│
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐│
│  │                  DIGITAL ONLY                          ││
│  │                                                         ││
│  │  📧 Email    📱 SMS    📱 AirDrop    📱 QR Code        ││
│  │              $4.99 Digital Package                     ││
│  └─────────────────────────────────────────────────────────┘│
│                                                             │
│                                                             │
│              ┌─────────────────────────────┐               │
│              │    CHECKOUT - $12.99        │               │
│              └─────────────────────────────┘               │
└─────────────────────────────────────────────────────────────┘
```

### React Native Component
```typescript
// src/screens/ProductSelectionScreen.tsx
export const ProductSelectionScreen = () => {
  const { printerStatus } = usePrinterStatus()
  const [printQuantities, setPrintQuantities] = useState({})
  const [digitalChannels, setDigitalChannels] = useState([])
  const { total } = useOrderCalculation(printQuantities, digitalChannels)
  
  return (
    <SafeAreaView style={styles.container}>
      <Header title="Choose Products" showBack />
      
      <ScrollView style={styles.content}>
        {printerStatus.connected && (
          <PrintOptionsCard
            quantities={printQuantities}
            onQuantityChange={setPrintQuantities}
          />
        )}
        
        <DigitalOptionsCard
          selectedChannels={digitalChannels}
          onChannelsChange={setDigitalChannels}
          includedWithPrint={Object.values(printQuantities).some(q => q > 0)}
        />
      </ScrollView>
      
      <View style={styles.bottomBar}>
        <OrderSummary total={total} />
        <PrimaryButton
          title={`CHECKOUT - $${total.toFixed(2)}`}
          onPress={() => navigation.navigate('Payment')}
        />
      </View>
    </SafeAreaView>
  )
}
```

---

## Screen 6: Payment & Checkout

### Purpose
Secure payment processing with clear confirmation.

### Layout
```
┌─────────────────────────────────────────────────────────────┐
│  ← Back                  Payment                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                    Order Summary                            │
│  ┌─────────────────────────────────────────────────────────┐│
│  │  2×6 Strip (1x)                             $12.99     ││
│  │  Digital Package (Email)                      FREE     ││
│  │  ────────────────────────────────────────────────      ││
│  │  Total                                       $12.99     ││
│  └─────────────────────────────────────────────────────────┘│
│                                                             │
│                    Payment Method                           │
│  ┌─────────────────────────────────────────────────────────┐│
│  │                                                         ││
│  │     💳                    📱                           ││
│  │  Tap Card                QR Code                       ││
│  │                                                         ││
│  │  ┌─────────────────────────────────────────────────┐   ││
│  │  │          [CARD READER AREA]                     │   ││
│  │  │         Tap or Insert Card                      │   ││
│  │  └─────────────────────────────────────────────────┘   ││
│  └─────────────────────────────────────────────────────────┘│
│                                                             │
│              🔒 Secure payment by Stripe                   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### React Native Component
```typescript
// src/screens/PaymentScreen.tsx
export const PaymentScreen = () => {
  const { order } = useRoute().params
  const { processPayment, isProcessing } = usePayment()
  const [paymentMethod, setPaymentMethod] = useState('card')
  
  return (
    <SafeAreaView style={styles.container}>
      <Header title="Payment" showBack />
      
      <ScrollView style={styles.content}>
        <OrderSummaryCard order={order} />
        
        <PaymentMethodSelector
          selected={paymentMethod}
          onSelect={setPaymentMethod}
        />
        
        {paymentMethod === 'card' && (
          <CardReaderInterface
            onPaymentResult={handlePaymentResult}
            isProcessing={isProcessing}
          />
        )}
        
        {paymentMethod === 'qr' && (
          <QRPaymentInterface />
        )}
      </ScrollView>
      
      <View style={styles.bottomBar}>
        <Text style={styles.securityText}>🔒 Secure payment by Stripe</Text>
      </View>
      
      {isProcessing && <ProcessingOverlay />}
    </SafeAreaView>
  )
}
```

---

## Screen 7: Success & Thank You

### Purpose
Confirmation screen with delivery status and branded messaging.

### Layout
```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                                                             │
│                         ✅                                 │
│                                                             │
│                   Thank You!                               │
│                 (Hero Typography)                          │
│                                                             │
│             Your photos are being prepared                 │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐│
│  │  📧 Digital photos sent to: user@email.com             ││
│  │  🖨️  Print will be ready in 60 seconds                 ││
│  │                                                         ││
│  │  Order #: PB-2024-1001                                 ││
│  └─────────────────────────────────────────────────────────┘│
│                                                             │
│                   [EVENT BRANDING]                         │
│                                                             │
│                                                             │
│            Returning to start in 10 seconds...             │
│                                                             │
│                 ┌─────────────────────┐                    │
│                 │    START AGAIN      │                    │
│                 └─────────────────────┘                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### React Native Component
```typescript
// src/screens/SuccessScreen.tsx
export const SuccessScreen = () => {
  const { order } = useRoute().params
  const { countdown } = useReturnCountdown(10)
  const { eventBranding } = useEventConfig()
  
  useEffect(() => {
    if (countdown === 0) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Attract' }]
      })
    }
  }, [countdown])
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.successIcon}>
          <Text style={styles.checkmark}>✅</Text>
        </View>
        
        <Text style={styles.heroText}>Thank You!</Text>
        <Text style={styles.subtitle}>Your photos are being prepared</Text>
        
        <DeliveryStatusCard order={order} />
        
        <EventBrandingDisplay branding={eventBranding} />
        
        <CountdownTimer 
          seconds={countdown}
          message="Returning to start in"
        />
        
        <SecondaryButton
          title="START AGAIN"
          onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Attract' }] })}
        />
      </View>
    </SafeAreaView>
  )
}
```

---

## Shared Components

### Touch-Friendly UI Components
```typescript
// src/components/ui/PrimaryButton.tsx
export const PrimaryButton = ({ title, onPress, disabled, size = 'default' }) => (
  <TouchableOpacity
    style={[
      styles.button,
      disabled && styles.disabled,
      size === 'large' && styles.large
    ]}
    onPress={onPress}
    disabled={disabled}
    activeOpacity={0.8}
  >
    <LinearGradient
      colors={['#4F46E5', '#8B5CF6']}
      style={styles.gradient}
    >
      <Text style={styles.text}>{title}</Text>
    </LinearGradient>
  </TouchableOpacity>
)

const styles = StyleSheet.create({
  button: {
    height: 60,
    borderRadius: 12,
    overflow: 'hidden',
    minWidth: 200
  },
  large: {
    height: 80,
    minWidth: 280
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  text: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600'
  },
  disabled: {
    opacity: 0.5
  }
})
```

### Status Indicators
```typescript
// src/components/ui/StatusIndicators.tsx
export const StatusIndicators = () => {
  const { cameraStatus } = useCameraStatus()
  const { printerStatus } = usePrinterStatus()
  
  return (
    <View style={styles.container}>
      <StatusDot
        color={cameraStatus.connected ? '#10B981' : '#EF4444'}
        label="Camera"
      />
      <StatusDot
        color={printerStatus.connected ? '#10B981' : '#64748B'}
        label="Printer"
      />
    </View>
  )
}
```

### External Camera Integration
```typescript
// src/components/camera/ExternalCameraPreview.tsx
export const ExternalCameraPreview = () => {
  const { previewStream } = useExternalCamera()
  
  return (
    <View style={styles.container}>
      {previewStream ? (
        <CameraPreviewView source={previewStream} style={styles.preview} />
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>
            Connect Canon R100 via USB-C
          </Text>
        </View>
      )}
    </View>
  )
}
```

---

## Admin Configuration Interface

### Layout for Settings Screen
```
┌─────────────────────────────────────────────────────────────┐
│  ✕ Close               Admin Settings                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Mode Configuration                                         │
│  ┌─────────────────────────────────────────────────────────┐│
│  │  ◉ Coin-Op Mode    ○ Rental Mode    ○ Free Play        ││
│  │  ◉ Print + Digital ○ Digital Only                      ││
│  └─────────────────────────────────────────────────────────┘│
│                                                             │
│  Pricing                                                    │
│  ┌─────────────────────────────────────────────────────────┐│
│  │  2×6 Strip:    [$12.99]                                ││
│  │  4×6 Single:   [$8.99]                                 ││
│  │  Digital Only: [$4.99]                                 ││
│  └─────────────────────────────────────────────────────────┘│
│                                                             │
│  Camera Settings                                            │
│  ┌─────────────────────────────────────────────────────────┐│
│  │  ◉ Internal Camera  ○ External (Canon R100)            ││
│  │  Countdown: [3] seconds                                 ││
│  │  Max Retakes: [1]                                       ││
│  └─────────────────────────────────────────────────────────┘│
│                                                             │
│                 ┌─────────────────────┐                    │
│                 │    SAVE CHANGES     │                    │
│                 └─────────────────────┘                    │
└─────────────────────────────────────────────────────────────┘
```

This comprehensive UI/UX design provides:

1. **Modern iPad-optimized interface** with large touch targets and clear hierarchy
2. **Integration points** for external cameras and printer status
3. **Responsive design** that handles different hardware configurations
4. **Clear user flow** from attraction to completion
5. **Admin configuration** accessible via hidden gesture
6. **Error state handling** with graceful fallbacks

The design follows the React Native/Expo architecture described in your copilot instructions, using hooks-first patterns and clean component separation.