import React, { useState, useRef, useEffect } from 'react'
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity,
  Alert,
  Animated
} from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { RouteProp } from '@react-navigation/native'
import { Ionicons } from '@expo/vector-icons'
import { RootStackParamList } from '../types/navigation'
import { GradientBackground, Button } from '../ui'
import { theme } from '../theme'

type PinEntryScreenNavigationProp = StackNavigationProp<RootStackParamList, 'PinEntry'>
type PinEntryScreenRouteProp = RouteProp<RootStackParamList, 'PinEntry'>

interface PinEntryScreenProps {
  navigation: PinEntryScreenNavigationProp
  route: PinEntryScreenRouteProp
}

const DEFAULT_PIN = '1234' // En producción esto vendría de almacenamiento seguro

export const PinEntryScreen: React.FC<PinEntryScreenProps> = ({ navigation, route }) => {
  const [pin, setPin] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const shakeAnimation = useRef(new Animated.Value(0)).current

  const { onSuccess } = route.params

  useEffect(() => {
    if (attempts >= 3) {
      Alert.alert(
        'Acceso Bloqueado',
        'Demasiados intentos fallidos. Regresando a la pantalla principal.',
        [{ text: 'OK', onPress: () => navigation.navigate('Attract') }]
      )
    }
  }, [attempts, navigation])

  const handleNumberPress = (number: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + number)
    }
  }

  const handleDeletePress = () => {
    setPin(prev => prev.slice(0, -1))
  }

  const handleClearPress = () => {
    setPin('')
  }

  const shakeInput = () => {
    Animated.sequence([
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: -10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start()
  }

  const handleSubmit = async () => {
    if (pin.length !== 4) {
      Alert.alert('Error', 'Ingresa un PIN de 4 dígitos')
      return
    }

    setIsLoading(true)

    // Simular verificación de PIN
    setTimeout(() => {
      if (pin === DEFAULT_PIN) {
        setIsLoading(false)
        onSuccess()
      } else {
        setIsLoading(false)
        setAttempts(prev => prev + 1)
        setPin('')
        shakeInput()
        Alert.alert(
          'PIN Incorrecto',
          `PIN incorrecto. Intentos restantes: ${3 - attempts - 1}`,
          [{ text: 'OK' }]
        )
      }
    }, 1000)
  }

  const handleCancel = () => {
    navigation.navigate('Attract')
  }

  useEffect(() => {
    if (pin.length === 4) {
      handleSubmit()
    }
  }, [pin])

  const renderPinDots = () => {
    return (
      <Animated.View 
        style={[
          styles.pinDotsContainer,
          { transform: [{ translateX: shakeAnimation }] }
        ]}
      >
        {[0, 1, 2, 3].map(index => (
          <View
            key={index}
            style={[
              styles.pinDot,
              {
                backgroundColor: index < pin.length 
                  ? theme.colors.white 
                  : 'rgba(255, 255, 255, 0.3)'
              }
            ]}
          />
        ))}
      </Animated.View>
    )
  }

  const renderNumberPad = () => {
    const numbers = [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      ['', '0', 'delete']
    ]

    return (
      <View style={styles.numberPad}>
        {numbers.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.numberRow}>
            {row.map((number, colIndex) => {
              if (number === '') {
                return <View key={colIndex} style={styles.numberButton} />
              }

              if (number === 'delete') {
                return (
                  <TouchableOpacity
                    key={colIndex}
                    style={styles.numberButton}
                    onPress={handleDeletePress}
                    disabled={isLoading}
                  >
                    <Ionicons name="backspace-outline" size={28} color={theme.colors.white} />
                  </TouchableOpacity>
                )
              }

              return (
                <TouchableOpacity
                  key={colIndex}
                  style={styles.numberButton}
                  onPress={() => handleNumberPress(number)}
                  disabled={isLoading || pin.length >= 4}
                >
                  <Text style={styles.numberText}>{number}</Text>
                </TouchableOpacity>
              )
            })}
          </View>
        ))}
      </View>
    )
  }

  return (
    <GradientBackground variant="primary" style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} style={styles.cancelButton}>
          <Ionicons name="close" size={32} color={theme.colors.white} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.titleSection}>
          <Ionicons name="lock-closed" size={48} color={theme.colors.white} />
          <Text style={styles.title}>Modo Administrador</Text>
          <Text style={styles.subtitle}>Ingresa el PIN de 4 dígitos</Text>
        </View>

        {renderPinDots()}

        {renderNumberPad()}

        <View style={styles.actionSection}>
          <Button
            title="Limpiar"
            variant="outline"
            onPress={handleClearPress}
            disabled={isLoading || pin.length === 0}
            style={styles.clearButton}
          />
        </View>

        {isLoading && (
          <View style={styles.loadingOverlay}>
            <Text style={styles.loadingText}>Verificando...</Text>
          </View>
        )}
      </View>
    </GradientBackground>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: theme.spacing.lg,
    paddingTop: theme.spacing.xl,
  },
  cancelButton: {
    padding: theme.spacing.sm,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl * 2,
  },
  title: {
    ...theme.typography.title,
    color: theme.colors.white,
    textAlign: 'center',
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    ...theme.typography.body,
    color: theme.colors.white,
    textAlign: 'center',
    opacity: 0.8,
  },
  pinDotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.xl * 2,
    gap: theme.spacing.lg,
  },
  pinDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginHorizontal: theme.spacing.sm,
  },
  numberPad: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  numberRow: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
  },
  numberButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  numberText: {
    ...theme.typography.title,
    color: theme.colors.white,
    fontSize: 32,
  },
  actionSection: {
    width: '100%',
    alignItems: 'center',
  },
  clearButton: {
    minWidth: 120,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...theme.typography.body,
    color: theme.colors.white,
    fontSize: 18,
  },
})