# 📸 PhotoBooth Pro - React Native App

A modern, iPad-optimized photo booth application built with React Native and Expo. Features professional layouts, instant printing, digital delivery, and seamless payment processing.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator or physical iPad for testing

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on iOS simulator
npm run ios

# Run on physical device
npm run android
```

## 📱 Features

- **Modern UI**: Dark theme with blue-purple gradients, optimized for iPad portrait
- **Professional Layouts**: 1-Up, 2×2 Grid, Strip, and Boomerang capture modes
- **External Camera Support**: Canon R100 via USB-C/UVC integration
- **Template System**: Event branding with custom overlays and filters
- **Multiple Delivery Options**: Email, SMS, Print, QR code, AirDrop
- **Payment Integration**: Apple Pay, Card, Cash, QR code payments
- **Admin Configuration**: Hidden gesture access for kiosk management

## 🏗️ Architecture

### Project Structure
```
src/
├── components/          # Reusable UI components
├── screens/            # Main app screens
├── ui/                 # Design system components
├── hooks/              # Custom hooks for business logic
├── types/              # TypeScript type definitions
├── theme/              # Design tokens and styling
└── utils/              # Utility functions
```

### Tech Stack
- **Frontend**: React Native with Expo
- **Navigation**: React Navigation (Stack)
- **State Management**: React Query + React hooks
- **Styling**: StyleSheet with design system tokens
- **Camera**: react-native-vision-camera (external), expo-camera (internal)
- **Backend**: Supabase (photos, sessions, orders)
- **Delivery**: AWS SES (email), Twilio (SMS)
- **Payments**: Stripe/Square integration
- **Printing**: DNP printer SDK integration

## 📱 Screen Flow

1. **Attract Screen** - Video loop with "Tap to Start"
2. **Layout Selection** - Choose photo layout (1-Up, 2×2, Strip, Boomerang)
3. **Camera Capture** - Take photos with countdown and retake options
4. **Photo Preview** - Review and crop individual photos
5. **Template & Branding** - Apply overlays and custom branding
6. **Delivery & Payment** - Select delivery method and process payment
7. **Success Screen** - Confirmation with QR code and auto-return

## 🎨 Design System

### Colors
- **Primary**: `#4F46E5` (Indigo)
- **Secondary**: `#8B5CF6` (Purple)
- **Background**: `#1a1a2e` (Dark Navy)
- **Surface**: `#16213e` (Dark Blue)

### Typography
- **Hero**: 48px/56px, Bold (Attract screen)
- **Title**: 32px/40px, Semibold (Screen titles)
- **Headline**: 24px/32px, Semibold (Section headers)
- **Body**: 18px/26px, Regular (Main text)

### Touch Targets
- **Minimum**: 44×44pt (Apple HIG compliance)
- **Preferred**: 60×60pt (Primary actions)
- **Large**: 80×80pt (Key interactions)

## 🔌 Integrations

### Camera Support
```typescript
import { useCameraPhotoManager } from './src/hooks'

const { capturePhoto, photos, switchCameraMode } = useCameraPhotoManager({
  mode: 'external', // 'internal' | 'external'
  quality: 'high',
  enabledFlash: false
})
```

### Supabase (Backend)
```typescript
import { useSupabase } from './src/hooks'

const { createSession, savePhoto, createOrder } = useSupabase()
```

### SMS Delivery (Twilio)
```typescript
import { useSMSDelivery } from './src/hooks'

const { sendPhotos, validatePhoneNumber } = useSMSDelivery()
```

### Email Delivery (AWS SES)
```typescript
import { useEmailDelivery } from './src/hooks'

const { sendPhotos, validateEmail } = useEmailDelivery()
```

### Printer Integration (DNP)
```typescript
import { usePrinter } from './src/hooks'

const { addToPrintQueue, printerStatus } = usePrinter()
```

## ⚙️ Configuration

### Environment Variables
Create `.env` file in project root:

```env
# Supabase
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# AWS SES
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
FROM_EMAIL=noreply@yourdomain.com

# Twilio
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# Stripe
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
```

### Admin Access
- **Gesture**: 5 taps in bottom-right corner within 2 seconds
- **PIN**: Configurable 4-digit code
- **Features**: Mode switching, pricing, layout management, hardware status

## 🧪 Testing

### Unit Tests
```bash
npm test                 # Run all tests
npm run test:ui         # Run tests with UI
```

### E2E Tests
```bash
npm run build:e2e:ios   # Build for iOS E2E
npm run test:e2e:ios    # Run iOS E2E tests
```

### Test Structure
- **Unit**: Individual hooks and utilities
- **Integration**: Hook combinations with MSW mocking
- **E2E**: Complete user flows with Detox

## 📦 Deployment

### Build for Production
```bash
# iOS
expo build:ios --type app-store

# Android
expo build:android --type app-bundle
```

### Kiosk Mode Setup
1. Enable Guided Access (iOS) or Kiosk Mode (Android)
2. Configure auto-start on device boot
3. Set up remote configuration management
4. Enable crash reporting and analytics

## 🔧 Hardware Requirements

### Recommended iPad Setup
- **Model**: iPad Air 4th gen or newer
- **OS**: iOS 15+
- **Storage**: 64GB minimum
- **Connectivity**: Wi-Fi + Cellular for reliability

### External Hardware
- **Camera**: Canon R100 with USB-C connection
- **Printer**: DNP DS40/DS80 series
- **Payment**: Square Terminal or Stripe Terminal
- **Network**: Ethernet preferred for stability

## 🆘 Troubleshooting

### Common Issues

**Camera not detected**
- Check USB-C connection
- Verify camera permissions in iOS Settings
- Restart app to re-initialize camera

**Print jobs failing**
- Check printer connection and power
- Verify paper and ink levels
- Clear print queue and retry

**Network issues**
- Test internet connectivity
- Check Supabase/AWS service status
- Enable offline mode for graceful degradation

## 📄 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📞 Support

- **Documentation**: [Link to docs]
- **Issues**: GitHub Issues
- **Email**: support@photobooth-pro.com