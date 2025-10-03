import React from 'react'
import { View, StyleSheet, ViewProps, TouchableOpacity, TouchableOpacityProps } from 'react-native'
import { theme } from '../theme'

interface CardProps extends ViewProps {
  variant?: 'default' | 'elevated' | 'outlined'
  padding?: keyof typeof theme.spacing
  children: React.ReactNode
}

interface SelectableCardProps extends TouchableOpacityProps {
  selected?: boolean
  variant?: 'default' | 'elevated' | 'outlined'
  padding?: keyof typeof theme.spacing
  children: React.ReactNode
}

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  padding = 'lg',
  children,
  style,
  ...props
}) => {
  const cardStyle = getCardStyle(variant)
  
  return (
    <View
      style={[
        styles.base,
        cardStyle,
        { padding: theme.spacing[padding] },
        style
      ]}
      {...props}
    >
      {children}
    </View>
  )
}

export const SelectableCard: React.FC<SelectableCardProps> = ({
  selected = false,
  variant = 'default',
  padding = 'lg',
  children,
  style,
  ...props
}) => {
  const cardStyle = getCardStyle(variant)
  
  return (
    <TouchableOpacity
      style={[
        styles.base,
        cardStyle,
        selected && styles.selected,
        { padding: theme.spacing[padding] },
        style
      ]}
      activeOpacity={0.8}
      {...props}
    >
      {children}
    </TouchableOpacity>
  )
}

const getCardStyle = (variant: string) => {
  switch (variant) {
    case 'elevated':
      return {
        backgroundColor: theme.colors.surface,
        ...theme.shadows.md,
      }
    case 'outlined':
      return {
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.gray[700],
      }
    default:
      return {
        backgroundColor: theme.colors.surface,
        ...theme.shadows.sm,
      }
  }
}

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.borderRadius.lg,
  },
  selected: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.card,
  },
})