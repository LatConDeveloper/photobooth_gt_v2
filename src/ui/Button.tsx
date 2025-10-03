import React from 'react'
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, TouchableOpacityProps } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { theme } from '../theme'

interface ButtonProps extends TouchableOpacityProps {
  title: string
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  size?: 'small' | 'medium' | 'large'
  loading?: boolean
  icon?: React.ReactNode
}

export const Button: React.FC<ButtonProps> = ({
  title,
  variant = 'primary',
  size = 'medium',
  loading = false,
  icon,
  disabled,
  style,
  ...props
}) => {
  const buttonStyle = getButtonStyle(variant, size)
  const textStyle = getTextStyle(variant, size)

  const renderContent = () => (
    <>
      {loading && (
        <ActivityIndicator 
          size="small" 
          color={variant === 'primary' ? theme.colors.white : theme.colors.primary} 
          style={styles.loader}
        />
      )}
      {icon && !loading && icon}
      <Text style={[textStyle, (loading || icon) ? styles.textWithIcon : undefined]}>
        {title}
      </Text>
    </>
  )

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        style={[buttonStyle, disabled && styles.disabled, style]}
        disabled={disabled || loading}
        activeOpacity={0.8}
        {...props}
      >
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.secondary]}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          {renderContent()}
        </LinearGradient>
      </TouchableOpacity>
    )
  }

  return (
    <TouchableOpacity
      style={[buttonStyle, disabled && styles.disabled, style]}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}
    >
      {renderContent()}
    </TouchableOpacity>
  )
}

const getButtonStyle = (variant: string, size: string) => {
  const baseStyle = {
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    flexDirection: 'row' as const,
  }

  const sizeStyles = {
    small: { height: 54, paddingHorizontal: 20 },
    medium: { height: 74, paddingHorizontal: 28 },
    large: { height: 94, paddingHorizontal: 36 },
  }

  const variantStyles = {
    primary: { overflow: 'hidden' as const },
    secondary: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.primary },
    outline: { borderWidth: 2, borderColor: theme.colors.primary },
    ghost: { backgroundColor: 'transparent' },
  }

  return [baseStyle, sizeStyles[size], variantStyles[variant]]
}

const getTextStyle = (variant: string, size: string) => {
  const sizeStyles = {
    small: { ...theme.typography.small, fontSize: 16 },
    medium: { ...theme.typography.caption, fontSize: 18 },
    large: { ...theme.typography.headline, fontSize: 20 },
  }

  const variantStyles = {
    primary: { color: theme.colors.white },
    secondary: { color: theme.colors.primary },
    outline: { color: theme.colors.primary },
    ghost: { color: theme.colors.text.primary },
  }

  return [sizeStyles[size], variantStyles[variant]]
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  disabled: {
    opacity: 0.5,
  },
  loader: {
    marginRight: theme.spacing.sm,
  },
  textWithIcon: {
    marginLeft: theme.spacing.lg,
  },
})