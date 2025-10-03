import React from 'react'
import { View, StyleSheet, ViewProps } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { theme } from '../theme'

interface GradientBackgroundProps extends ViewProps {
  variant?: 'primary' | 'dark' | 'surface'
  children: React.ReactNode
}

export const GradientBackground: React.FC<GradientBackgroundProps> = ({
  variant = 'primary',
  children,
  style,
  ...props
}) => {
  const getGradientColors = () => {
    switch (variant) {
      case 'primary':
        return [theme.colors.primary, theme.colors.secondary]
      case 'dark':
        return [theme.colors.background, theme.colors.surface]
      case 'surface':
        return [theme.colors.surface, theme.colors.card]
      default:
        return [theme.colors.primary, theme.colors.secondary]
    }
  }

  return (
    <LinearGradient
      colors={getGradientColors()}
      style={[styles.container, style]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      {...props}
    >
      {children}
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})