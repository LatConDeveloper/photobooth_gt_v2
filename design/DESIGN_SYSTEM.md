# 🎨 PhotoBooth Design System

## Design Tokens

### Color Palette
```typescript
export const tokens = {
  colors: {
    // Primary Brand Colors
    primary: {
      50: '#EEF2FF',
      100: '#E0E7FF', 
      500: '#4F46E5',  // Main brand
      600: '#4338CA',
      900: '#312E81'
    },
    
    // Secondary Purple
    secondary: {
      50: '#FAF5FF',
      100: '#F3E8FF',
      500: '#8B5CF6',  // Accent color
      600: '#7C3AED',
      900: '#581C87'
    },
    
    // Semantic Colors
    success: '#10B981',
    warning: '#F59E0B', 
    error: '#EF4444',
    info: '#3B82F6',
    
    // Neutral Colors
    neutral: {
      0: '#FFFFFF',
      50: '#F8FAFC',
      100: '#F1F5F9',
      200: '#E2E8F0',
      300: '#CBD5E1',
      400: '#94A3B8',
      500: '#64748B',
      600: '#475569',
      700: '#334155',
      800: '#1E293B',
      900: '#0F172A'
    }
  },
  
  // Spacing Scale (pt for iOS)
  spacing: {
    xs: 4,    // 4pt
    sm: 8,    // 8pt  
    md: 16,   // 16pt
    lg: 24,   // 24pt
    xl: 32,   // 32pt
    xxl: 48,  // 48pt
    xxxl: 64  // 64pt
  },
  
  // Border Radius
  radius: {
    sm: 6,    // Small elements
    md: 8,    // Buttons  
    lg: 12,   // Cards
    xl: 16,   // Major containers
    full: 999 // Pills/circular
  },
  
  // Shadows
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1
    },
    md: {
      shadowColor: '#000', 
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15, 
      shadowRadius: 16,
      elevation: 8
    }
  }
}
```

## Typography Scale

### Font Sizes (iPad Optimized)
```typescript
export const typography = {
  // Display Text (Attract Screen)
  hero: {
    fontSize: 48,
    lineHeight: 56,
    fontWeight: '700',
    letterSpacing: -0.5
  },
  
  // Screen Titles  
  title: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '600',
    letterSpacing: -0.3
  },
  
  // Section Headers
  headline: {
    fontSize: 24, 
    lineHeight: 32,
    fontWeight: '600',
    letterSpacing: -0.2
  },
  
  // Main Body Text
  body: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '400',
    letterSpacing: 0
  },
  
  // Button Labels
  caption: {
    fontSize: 16,
    lineHeight: 24, 
    fontWeight: '500',
    letterSpacing: 0.1
  },
  
  // Helper Text
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400', 
    letterSpacing: 0.1
  },
  
  // Large UI Elements (Countdown)
  display: {
    fontSize: 96,
    lineHeight: 100,
    fontWeight: '800',
    letterSpacing: -1
  }
}
```

## Component Specifications

### Touch Targets
- **Minimum size**: 44×44 pt (Apple HIG)
- **Preferred size**: 60×60 pt for primary actions
- **Large actions**: 80×80 pt for key flows
- **Spacing between targets**: Minimum 8pt

### Animation Timing
```typescript
export const animations = {
  // Micro-interactions
  quick: 150,     // Button press, small state changes
  
  // UI Transitions  
  default: 300,   // Screen transitions, sheet presentations
  
  // Complex animations
  slow: 500,      // Layout changes, complex transitions
  
  // Easing curves
  easing: {
    standard: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
    decelerate: 'cubic-bezier(0.0, 0.0, 0.2, 1)', 
    accelerate: 'cubic-bezier(0.4, 0.0, 1, 1)'
  }
}
```

## Layout Grid

### iPad Portrait (768×1024 pt)
```typescript
export const layout = {
  // Screen dimensions
  screen: {
    width: 768,
    height: 1024,
    safeArea: {
      top: 24,
      bottom: 34,  // Home indicator
      left: 0,
      right: 0
    }
  },
  
  // Content areas
  header: {
    height: 64,
    padding: 16
  },
  
  content: {
    padding: 24,
    maxWidth: 720  // Content width
  },
  
  bottomBar: {
    height: 100,
    padding: 20
  },
  
  // Grid system (24-column for iPad)
  columns: 24,
  gutter: 16,
  margin: 24
}
```

## Component Library

### Button Hierarchy
```typescript
// Primary Action Button
export const PrimaryButton = {
  height: 60,
  paddingHorizontal: 32,
  borderRadius: 12,
  background: 'linear-gradient(135deg, #4F46E5, #8B5CF6)',
  typography: typography.caption,
  color: tokens.colors.neutral[0],
  activeOpacity: 0.8
}

// Secondary Button  
export const SecondaryButton = {
  height: 60,
  paddingHorizontal: 32,
  borderRadius: 12,
  borderWidth: 2,
  borderColor: tokens.colors.primary[500],
  backgroundColor: tokens.colors.neutral[0],
  typography: typography.caption,
  color: tokens.colors.primary[500]
}

// Danger Button
export const DangerButton = {
  height: 60,
  paddingHorizontal: 32,
  borderRadius: 12,
  backgroundColor: tokens.colors.error,
  typography: typography.caption,
  color: tokens.colors.neutral[0]
}
```

### Card Components
```typescript
export const Card = {
  backgroundColor: tokens.colors.neutral[0],
  borderRadius: tokens.radius.lg,
  padding: tokens.spacing.lg,
  shadow: tokens.shadows.md,
  borderWidth: 1,
  borderColor: tokens.colors.neutral[200]
}

export const SelectableCard = {
  ...Card,
  borderWidth: 2,
  states: {
    default: {
      borderColor: tokens.colors.neutral[200]
    },
    selected: {
      borderColor: tokens.colors.primary[500],
      backgroundColor: tokens.colors.primary[50]
    },
    hover: {
      borderColor: tokens.colors.primary[300],
      backgroundColor: tokens.colors.neutral[50]
    }
  }
}
```

### Input Components
```typescript
export const TextInput = {
  height: 56,
  paddingHorizontal: 16,
  borderRadius: tokens.radius.md,
  borderWidth: 1,
  borderColor: tokens.colors.neutral[300],
  backgroundColor: tokens.colors.neutral[0],
  typography: typography.body,
  
  states: {
    focused: {
      borderColor: tokens.colors.primary[500],
      borderWidth: 2
    },
    error: {
      borderColor: tokens.colors.error,
      borderWidth: 2
    }
  }
}

export const Slider = {
  height: 44,
  trackHeight: 4,
  thumbSize: 24,
  trackColor: tokens.colors.neutral[200],
  activeTrackColor: tokens.colors.primary[500],
  thumbColor: tokens.colors.neutral[0],
  thumbBorderColor: tokens.colors.primary[500]
}
```

## State Management

### Loading States
```typescript
export const LoadingStates = {
  // Skeleton placeholder
  skeleton: {
    backgroundColor: tokens.colors.neutral[100],
    animation: 'pulse',
    borderRadius: tokens.radius.md
  },
  
  // Spinner overlay
  spinner: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    backdropFilter: 'blur(4px)',
    spinnerColor: tokens.colors.primary[500]
  },
  
  // Progress indicator
  progress: {
    height: 4,
    backgroundColor: tokens.colors.neutral[200],
    fillColor: tokens.colors.primary[500],
    borderRadius: tokens.radius.sm
  }
}
```

### Error States
```typescript
export const ErrorStates = {
  // Inline error message
  inline: {
    color: tokens.colors.error,
    typography: typography.small,
    icon: 'exclamation-triangle'
  },
  
  // Error card
  card: {
    backgroundColor: '#FEF2F2',
    borderColor: tokens.colors.error,
    borderWidth: 1,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.lg
  },
  
  // Empty state
  empty: {
    illustration: 'photo-placeholder',
    title: typography.headline,
    description: typography.body,
    action: PrimaryButton
  }
}
```

## Accessibility

### WCAG Compliance
```typescript
export const accessibility = {
  // Color contrast ratios (WCAG AA)
  contrast: {
    normal: 4.5,    // Normal text
    large: 3.0,     // Large text (18pt+)
    ui: 3.0         // UI components
  },
  
  // Touch targets
  touchTarget: {
    minimum: 44,    // Minimum size
    preferred: 60   // Recommended size
  },
  
  // Focus indicators
  focus: {
    borderWidth: 3,
    borderColor: tokens.colors.primary[500],
    borderRadius: tokens.radius.md,
    outline: 'none'
  },
  
  // Screen reader labels
  labels: {
    required: true,
    descriptive: true,
    actionable: true
  }
}
```

## Motion Design

### Page Transitions
```typescript
export const transitions = {
  // Stack navigation (iOS style)
  stack: {
    duration: 300,
    easing: animations.easing.standard,
    transform: 'translateX(100%)'
  },
  
  // Modal presentation
  modal: {
    duration: 400,
    easing: animations.easing.decelerate,
    transform: 'translateY(100%)',
    backdrop: {
      opacity: 0.5,
      backgroundColor: '#000'
    }
  },
  
  // Sheet presentation  
  sheet: {
    duration: 300,
    easing: animations.easing.standard,
    transform: 'translateY(50%)',
    borderRadius: [tokens.radius.xl, tokens.radius.xl, 0, 0]
  }
}
```

### Micro-animations
```typescript
export const microAnimations = {
  // Button press
  buttonPress: {
    duration: 150,
    scale: 0.96,
    opacity: 0.8
  },
  
  // Loading pulse
  pulse: {
    duration: 1000,
    opacity: [1, 0.5, 1],
    repeat: true
  },
  
  // Success checkmark
  checkmark: {
    duration: 600,
    strokeDasharray: 100,
    strokeDashoffset: [100, 0],
    easing: animations.easing.decelerate
  },
  
  // Countdown timer
  countdown: {
    duration: 1000,
    scale: [1.2, 1.0],
    opacity: [0.8, 1.0],
    easing: animations.easing.standard
  }
}
```

This design system provides:
- **Consistent visual language** across all screens
- **iPad-optimized sizing** for touch interactions  
- **Accessibility compliance** with WCAG guidelines
- **Performance-minded** animation specifications
- **Scalable token system** for easy theme customization
- **Modern iOS design patterns** following Apple HIG