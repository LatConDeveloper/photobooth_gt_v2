import React from 'react'
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { theme } from '../theme'

interface HeaderBarProps {
  title?: string
  showBack?: boolean
  onBackPress?: () => void
  rightContent?: React.ReactNode
  variant?: 'default' | 'transparent'
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  title,
  showBack = false,
  onBackPress,
  rightContent,
  variant = 'default'
}) => {
  return (
    <SafeAreaView style={[styles.container, variant === 'transparent' && styles.transparent]}>
      <View style={styles.header}>
        <View style={styles.leftSection}>
          {showBack && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={onBackPress}
              activeOpacity={0.7}
            >
              <Ionicons 
                name="chevron-back" 
                size={28} 
                color={theme.colors.text.primary} 
              />
            </TouchableOpacity>
          )}
        </View>
        
        <View style={styles.centerSection}>
          {title && (
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
          )}
        </View>
        
        <View style={styles.rightSection}>
          {rightContent}
        </View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
  },
  transparent: {
    backgroundColor: 'transparent',
  },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  leftSection: {
    width: 60,
    alignItems: 'flex-start',
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
  },
  rightSection: {
    width: 60,
    alignItems: 'flex-end',
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.full,
  },
  title: {
    ...theme.typography.headline,
    color: theme.colors.text.primary,
  },
})