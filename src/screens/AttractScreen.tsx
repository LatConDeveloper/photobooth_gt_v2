import React, { useState, useRef } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Alert, Animated } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { Ionicons } from '@expo/vector-icons'
import { RootStackParamList } from '../types/navigation'
import { GradientBackground, Button } from '../ui'
import { theme } from '../theme'

type AttractScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Attract'>

interface AttractScreenProps {
  navigation: AttractScreenNavigationProp
}

const { width, height } = Dimensions.get('window')

export const AttractScreen: React.FC<AttractScreenProps> = ({ navigation }) => {
  const [adminTapCount, setAdminTapCount] = useState(0)
  const [showAdminIndicator, setShowAdminIndicator] = useState(false)
  const adminIndicatorOpacity = useRef(new Animated.Value(0)).current
  const resetTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const handleTapToStart = () => {
    navigation.navigate('LayoutSelection')
  }

  const handleAdminAreaTap = () => {
    const newCount = adminTapCount + 1
    setAdminTapCount(newCount)

    // Mostrar indicador visual desde el primer tap
    if (newCount >= 1 && !showAdminIndicator) {
      setShowAdminIndicator(true)
      Animated.timing(adminIndicatorOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start()
    }

    // Animar el indicador con cada tap
    if (showAdminIndicator) {
      Animated.sequence([
        Animated.timing(adminIndicatorOpacity, {
          toValue: 0.3,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(adminIndicatorOpacity, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start()
    }

    // Resetear contador después de 4 segundos de inactividad
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current)
    }
    
    resetTimeoutRef.current = setTimeout(() => {
      setAdminTapCount(0)
      setShowAdminIndicator(false)
      Animated.timing(adminIndicatorOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start()
    }, 4000)

    // Acceder al modo administrador con 5 taps
    if (newCount >= 5) {
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current)
      }
      setAdminTapCount(0)
      setShowAdminIndicator(false)
      Animated.timing(adminIndicatorOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start()
      
      // Aquí normalmente se abriría un prompt para PIN
      navigation.navigate('PinEntry', {
        onSuccess: () => {
          navigation.navigate('Admin')
        }
      })
    }
  }

  return (
    <TouchableOpacity 
      style={styles.fullScreenTap}
      onPress={handleTapToStart}
      activeOpacity={1}
    >
      <GradientBackground variant="primary" style={styles.container}>
        <View style={styles.content}>
          {/* Logo/Brand Area */}
          <View style={styles.logoSection}>
            <View style={styles.logoPlaceholder}>
              <Text style={styles.logoText}>📸</Text>
              <Text style={styles.brandText}>PhotoBooth Pro</Text>
            </View>
          </View>

          {/* Video/Image Area */}
          <View style={styles.mediaSection}>
            <View style={styles.mediaPlaceholder}>
              <Text style={styles.mediaText}>🎬</Text>
              <Text style={styles.mediaLabel}>Promo Video/Image</Text>
            </View>
          </View>

          {/* Main CTA */}
          <View style={styles.ctaSection}>
            <Text style={styles.heroTitle}>Create Amazing Memories</Text>
            <Text style={styles.subtitle}>
              Professional photo booth experience with instant prints and digital delivery
            </Text>
            
            <View style={styles.ctaButton}>
              <Button
                title="TAP TO START"
                size="large"
                variant="secondary"
                onPress={handleTapToStart}
              />
            </View>
          </View>

          {/* Footer Info */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Touch anywhere to begin</Text>
          </View>
        </View>

        {/* Admin Access Area */}
        <TouchableOpacity 
          style={styles.adminAccess} 
          onPress={handleAdminAreaTap}
          activeOpacity={0.7}
        >
          {/* Ícono siempre visible */}
          <View style={styles.adminIcon}>
            <Ionicons 
              name="settings-outline" 
              size={20} 
              color="rgba(255, 255, 255, 0.3)" 
            />
          </View>
          
          {/* Indicador de progreso */}
          {showAdminIndicator && (
            <Animated.View 
              style={[
                styles.adminIndicator, 
                { opacity: adminIndicatorOpacity }
              ]}
            >
              <Text style={styles.adminIndicatorText}>
                {adminTapCount}/5
              </Text>
              <Text style={styles.adminIndicatorLabel}>Admin</Text>
            </Animated.View>
          )}
        </TouchableOpacity>
      </GradientBackground>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  fullScreenTap: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
  },
  logoSection: {
    alignItems: 'center',
    paddingTop: theme.spacing.xl,
  },
  logoPlaceholder: {
    alignItems: 'center',
  },
  logoText: {
    fontSize: 48,
    marginBottom: theme.spacing.sm,
  },
  brandText: {
    ...theme.typography.title,
    color: theme.colors.white,
    textAlign: 'center',
  },
  mediaSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: theme.spacing.xl,
  },
  mediaPlaceholder: {
    width: width * 0.7,
    height: height * 0.3,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: theme.borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderStyle: 'dashed',
  },
  mediaText: {
    fontSize: 64,
    marginBottom: theme.spacing.sm,
  },
  mediaLabel: {
    ...theme.typography.caption,
    color: theme.colors.white,
    opacity: 0.8,
  },
  ctaSection: {
    alignItems: 'center',
    paddingBottom: theme.spacing.xl,
  },
  heroTitle: {
    ...theme.typography.hero,
    color: theme.colors.white,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
  },
  subtitle: {
    ...theme.typography.body,
    color: theme.colors.white,
    textAlign: 'center',
    opacity: 0.9,
    marginBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.lg,
  },
  ctaButton: {
    width: '100%',
    maxWidth: 400,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: theme.spacing.lg,
  },
  footerText: {
    ...theme.typography.small,
    color: theme.colors.white,
    opacity: 0.7,
  },
  adminAccess: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  adminIcon: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  adminIndicator: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 70,
    position: 'absolute',
    bottom: 70,
    right: 0,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  adminIndicatorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 2,
  },
  adminIndicatorLabel: {
    fontSize: 10,
    color: '#666666',
    opacity: 0.8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
})