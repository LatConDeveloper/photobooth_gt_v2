import React, { useState, useEffect } from 'react'
import { View, Text, StyleSheet, Dimensions } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { RouteProp } from '@react-navigation/native'
import { RootStackParamList } from '../types/navigation'
import { GradientBackground, Button, Card } from '../ui'
import { theme } from '../theme'

type SuccessNavigationProp = StackNavigationProp<RootStackParamList, 'Success'>
type SuccessRouteProp = RouteProp<RootStackParamList, 'Success'>

interface SuccessScreenProps {
  navigation: SuccessNavigationProp
  route: SuccessRouteProp
}

const { width } = Dimensions.get('window')

export const SuccessScreen: React.FC<SuccessScreenProps> = ({ navigation, route }) => {
  const { orderData } = route.params
  const [countdown, setCountdown] = useState(15)

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          navigation.reset({
            index: 0,
            routes: [{ name: 'Attract' }]
          })
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [navigation])

  const handleStartAgain = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Attract' }]
    })
  }

  const handleShare = () => {
    // TODO: Implement share functionality
    console.log('Share photos:', orderData)
  }

  const handleSave = () => {
    // TODO: Implement save to camera roll
    console.log('Save photos:', orderData)
  }

  return (
    <GradientBackground variant="primary">
      <View style={styles.container}>
        {/* Success Header */}
        <View style={styles.headerSection}>
          <Text style={styles.successIcon}>✅</Text>
          <Text style={styles.successTitle}>Thank You!</Text>
          <Text style={styles.successSubtitle}>
            Your photos are being processed
          </Text>
        </View>
        
        {/* Order Details */}
        <Card style={styles.detailsCard}>
          <Text style={styles.detailsTitle}>Order Details</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Order ID:</Text>
            <Text style={styles.detailValue}>{orderData.id}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Layout:</Text>
            <Text style={styles.detailValue}>{orderData.layout.name}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Photos:</Text>
            <Text style={styles.detailValue}>{orderData.photos.length} shots</Text>
          </View>
          
          {orderData.deliveryMethod.type === 'email' && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Email sent to:</Text>
              <Text style={styles.detailValue}>{orderData.deliveryMethod.destination}</Text>
            </View>
          )}
          
          {orderData.deliveryMethod.type === 'sms' && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>SMS sent to:</Text>
              <Text style={styles.detailValue}>{orderData.deliveryMethod.destination}</Text>
            </View>
          )}
          
          {orderData.deliveryMethod.type === 'print' && (
            <View style={styles.printStatus}>
              <Text style={styles.printIcon}>🖨️</Text>
              <Text style={styles.printText}>Your print will be ready in 60 seconds</Text>
            </View>
          )}
        </Card>
        
        {/* QR Code */}
        {(orderData.deliveryMethod.type === 'qr' || orderData.deliveryMethod.includeQR) && (
          <Card style={styles.qrCard}>
            <Text style={styles.qrTitle}>Scan to Download</Text>
            <View style={styles.qrCode}>
              <Text style={styles.qrIcon}>📦</Text>
              <Text style={styles.qrText}>QR Code</Text>
            </View>
            <Text style={styles.qrSubtitle}>Scan with your phone camera</Text>
          </Card>
        )}
        
        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <View style={styles.actionRow}>
            <Button
              title="Share"
              variant="secondary"
              onPress={handleShare}
              style={styles.actionButton}
            />
            <Button
              title="Save"
              variant="secondary"
              onPress={handleSave}
              style={styles.actionButton}
            />
          </View>
          
          <Button
            title="Start Again"
            variant="outline"
            onPress={handleStartAgain}
            style={styles.startAgainButton}
          />
        </View>
        
        {/* Auto-return Countdown */}
        <View style={styles.countdownSection}>
          <Text style={styles.countdownText}>
            Returning to start in {countdown} seconds
          </Text>
        </View>
      </View>
    </GradientBackground>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
  },
  headerSection: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  successIcon: {
    fontSize: 64,
    marginBottom: theme.spacing.lg,
  },
  successTitle: {
    ...theme.typography.hero,
    color: theme.colors.white,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
  },
  successSubtitle: {
    ...theme.typography.body,
    color: theme.colors.white,
    textAlign: 'center',
    opacity: 0.9,
  },
  detailsCard: {
    marginBottom: theme.spacing.lg,
  },
  detailsTitle: {
    ...theme.typography.headline,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
  detailLabel: {
    ...theme.typography.body,
    color: theme.colors.text.secondary,
  },
  detailValue: {
    ...theme.typography.body,
    color: theme.colors.text.primary,
    fontWeight: '600',
  },
  printStatus: {
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
    backgroundColor: theme.colors.success + '20',
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.md,
  },
  printIcon: {
    fontSize: 32,
    marginBottom: theme.spacing.sm,
  },
  printText: {
    ...theme.typography.caption,
    color: theme.colors.success,
    textAlign: 'center',
  },
  qrCard: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  qrTitle: {
    ...theme.typography.headline,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.lg,
  },
  qrCode: {
    width: 150,
    height: 150,
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  qrIcon: {
    fontSize: 48,
    marginBottom: theme.spacing.sm,
  },
  qrText: {
    ...theme.typography.caption,
    color: theme.colors.gray[700],
  },
  qrSubtitle: {
    ...theme.typography.small,
    color: theme.colors.text.secondary,
  },
  actionsSection: {
    gap: theme.spacing.lg,
  },
  actionRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  actionButton: {
    flex: 1,
  },
  startAgainButton: {
    alignSelf: 'center',
    minWidth: 200,
  },
  countdownSection: {
    alignItems: 'center',
    paddingTop: theme.spacing.xl,
  },
  countdownText: {
    ...theme.typography.small,
    color: theme.colors.white,
    opacity: 0.8,
  },
})