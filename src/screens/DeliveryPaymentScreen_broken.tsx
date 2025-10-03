import React, { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TextInput, Alert, Image } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { RouteProp } from '@react-navigation/native'
import { RootStackParamList, DeliveryMethod, PaymentMethod, OrderData } from '../types/navigation'
import { GradientBackground, HeaderBar, Button, SelectableCard, Card } from '../ui'
import { theme } from '../theme'
import { usePrinter } from '../hooks/usePrinter'
  photoPreviewTitle: {
    ...theme.typography.caption,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  photoScrollView: {
    marginBottom: theme.spacing.md,
  },
  photoPreviewContainer: {
    marginRight: theme.spacing.sm,
    alignItems: 'center',
  },
  photoPreview: {
    width: 60,
    height: 60,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
  },
  photoPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.gray[600],
    borderStyle: 'dashed',
  },
  photoPlaceholderText: {
    fontSize: 20,
    opacity: 0.5,
  },
  photoIndex: {
    ...theme.typography.small,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing.xs,
  },ntMethod, OrderData } from '../types/navigation'
import { GradientBackground, HeaderBar, Button, SelectableCard, Card } from '../ui'
import { theme } from '../theme'
import { usePrinter } from '../hooks/usePrinter'

type DeliveryPaymentNavigationProp = StackNavigationProp<RootStackParamList, 'DeliveryPayment'>
type DeliveryPaymentRouteProp = RouteProp<RootStackParamList, 'DeliveryPayment'>

interface DeliveryPaymentScreenProps {
  navigation: DeliveryPaymentNavigationProp
  route: DeliveryPaymentRouteProp
}

export const DeliveryPaymentScreen: React.FC<DeliveryPaymentScreenProps> = ({ navigation, route }) => {
  const { layout, photos, template, branding } = route.params
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>({ type: 'email' })
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>({ type: 'apple_pay', amount: layout.price, currency: 'USD' })
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  // Initialize printer hook
  const { 
    printerStatus, 
    addToPrintQueue, 
    printQueue,
    isPrinting 
  } = usePrinter()

  const handleBack = () => {
    navigation.goBack()
  }

  const handlePayment = async () => {
    console.log('=== PAYMENT PROCESSING ===')
    console.log('Photos received:', photos.length)
    console.log('Photo URIs:', photos.map(p => ({ id: p.id, uri: p.uri, shotNumber: p.shotNumber })))
    console.log('Layout:', layout.name)
    console.log('Delivery method:', deliveryMethod.type)
    
    setIsProcessing(true)
    
    try {
      // If print delivery is selected, add photos to print queue
      if (deliveryMethod.type === 'print') {
        console.log('Processing print order with photos:', photos)
        
        // Add each photo to the print queue
        for (const photo of photos) {
          if (photo.uri) {
            const printJobId = await addToPrintQueue(photo.uri, layout.id, 1)
            console.log(`Added photo ${photo.id} to print queue with job ID: ${printJobId}`)
          } else {
            console.warn(`Photo ${photo.id} has no URI, skipping print`)
          }
        }
        
        // Check if printer is available
        if (!printerStatus.connected) {
          Alert.alert(
            'Printer Not Available',
            'The printer is not connected. Your photos will be printed when the printer becomes available.',
            [{ text: 'OK' }]
          )
        } else if (printerStatus.status !== 'ready') {
          Alert.alert(
            'Printer Not Ready',
            `Printer status: ${printerStatus.status}. Your photos are queued for printing.`,
            [{ text: 'OK' }]
          )
        }
      }
      
      // Simulate payment processing
      setTimeout(() => {
        const orderData: OrderData = {
          id: `order-${Date.now()}`,
          sessionId: `session-${Date.now()}`,
          layout,
          photos,
          template,
          branding,
          deliveryMethod: {
            ...deliveryMethod,
            destination: deliveryMethod.type === 'email' ? email : 
                        deliveryMethod.type === 'sms' ? phone : 
                        deliveryMethod.type === 'print' ? 'DNP Printer' : ''
          },
          paymentMethod,
          totalAmount: layout.price,
          status: 'completed',
          createdAt: new Date().toISOString()
        }
        
        setIsProcessing(false)
        navigation.navigate('Success', { orderData })
      }, 2000)
      
    } catch (error) {
      console.error('Error processing payment/print:', error)
      Alert.alert(
        'Processing Error',
        'There was an error processing your order. Please try again.',
        [{ text: 'OK' }]
      )
      setIsProcessing(false)
    }
  }

  const renderDeliveryOption = (type: DeliveryMethod['type'], icon: string, title: string) => {
    // Special handling for print option to show printer status
    if (type === 'print') {
      return (
        <SelectableCard
          key={type}
          selected={deliveryMethod.type === type}
          onPress={() => setDeliveryMethod({ type })}
          style={[
            styles.deliveryOption,
            !printerStatus.connected && styles.disabledOption
          ]}
        >
          <Text style={styles.optionIcon}>{icon}</Text>
          <View style={styles.printOptionContent}>
            <Text style={styles.optionTitle}>{title}</Text>
            <Text style={[
              styles.printerStatus,
              printerStatus.connected ? styles.statusConnected : styles.statusDisconnected
            ]}>
              {printerStatus.connected 
                ? `${printerStatus.model || 'DNP Printer'} - ${printerStatus.status}`
                : 'Printer Offline'
              }
            </Text>
            {printQueue.length > 0 && (
              <Text style={styles.queueStatus}>
                {printQueue.length} jobs in queue
              </Text>
            )}
          </View>
        </SelectableCard>
      )
    }
    
    // Standard delivery option
    return (
      <SelectableCard
        key={type}
        selected={deliveryMethod.type === type}
        onPress={() => setDeliveryMethod({ type })}
        style={styles.deliveryOption}
      >
        <Text style={styles.optionIcon}>{icon}</Text>
        <Text style={styles.optionTitle}>{title}</Text>
      </SelectableCard>
    )
  }

  const renderPaymentOption = (type: PaymentMethod['type'], icon: string, title: string) => (
    <SelectableCard
      key={type}
      selected={paymentMethod.type === type}
      onPress={() => setPaymentMethod({ type, amount: layout.price, currency: 'USD' })}
      style={styles.paymentOption}
    >
      <Text style={styles.optionIcon}>{icon}</Text>
      <Text style={styles.optionTitle}>{title}</Text>
    </SelectableCard>
  )

  return (
    <GradientBackground variant="dark">
      <HeaderBar
        title="Delivery & Payment"
        showBack
        onBackPress={handleBack}
      />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Order Summary */}
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Order Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>{layout.name}</Text>
            <Text style={styles.summaryValue}>${layout.price}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Photos</Text>
            <Text style={styles.summaryValue}>{photos.length} captured</Text>
          </View>
          {template && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Template: {template.name}</Text>
              <Text style={styles.summaryValue}>Included</Text>
            </View>
          )}
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>${layout.price}</Text>
          </View>
        </Card>
        
        {/* Delivery Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose Delivery Method</Text>
          <View style={styles.optionsGrid}>
            {renderDeliveryOption('email', '📧', 'Email')}
            {renderDeliveryOption('sms', '📱', 'SMS')}
            {renderDeliveryOption('print', '🖨️', 'Print')}
            {renderDeliveryOption('qr', '📱', 'QR Code')}
          </View>
          
          {/* Delivery Details */}
          {deliveryMethod.type === 'email' && (
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <TextInput
                style={styles.textInput}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                placeholderTextColor={theme.colors.text.secondary}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          )}
          
          {deliveryMethod.type === 'sms' && (
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <TextInput
                style={styles.textInput}
                value={phone}
                onChangeText={setPhone}
                placeholder="Enter your phone number"
                placeholderTextColor={theme.colors.text.secondary}
                keyboardType="phone-pad"
              />
            </View>
          )}
        </View>
        
        {/* Payment Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.optionsGrid}>
            {renderPaymentOption('apple_pay', '🍎', 'Apple Pay')}
            {renderPaymentOption('card', '💳', 'Card')}
            {renderPaymentOption('cash', '💵', 'Cash')}
            {renderPaymentOption('qr', '📱', 'QR Code')}
          </View>
        </View>
        
        {/* Security Note */}
        <View style={styles.securitySection}>
          <Text style={styles.securityText}>🔒 Secure payment processing</Text>
        </View>
      </ScrollView>
      
      {/* Pay Button */}
      <View style={styles.bottomSection}>
        <Button
          title={isProcessing ? 'Processing...' : `Pay $${layout.price}`}
          onPress={handlePayment}
          disabled={isProcessing || !deliveryMethod.type || !paymentMethod.type}
          loading={isProcessing}
          size="large"
        />
      </View>
    </GradientBackground>
  )
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.xl,
  },
  summaryCard: {
    marginVertical: theme.spacing.lg,
  },
  summaryTitle: {
    ...theme.typography.headline,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
  summaryLabel: {
    ...theme.typography.body,
    color: theme.colors.text.secondary,
  },
  summaryValue: {
    ...theme.typography.body,
    color: theme.colors.text.primary,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[700],
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.md,
  },
  totalLabel: {
    ...theme.typography.headline,
    color: theme.colors.text.primary,
  },
  totalValue: {
    ...theme.typography.headline,
    color: theme.colors.primary,
    fontWeight: '700',
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    ...theme.typography.headline,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.lg,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  deliveryOption: {
    width: '47%',
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledOption: {
    opacity: 0.6,
  },
  printOptionContent: {
    alignItems: 'center',
    flex: 1,
  },
  printerStatus: {
    ...theme.typography.small,
    marginTop: theme.spacing.xs,
    textAlign: 'center',
  },
  statusConnected: {
    color: theme.colors.success,
  },
  statusDisconnected: {
    color: theme.colors.error,
  },
  queueStatus: {
    ...theme.typography.small,
    color: theme.colors.warning,
    marginTop: theme.spacing.xs,
    textAlign: 'center',
  },
  paymentOption: {
    width: '47%',
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIcon: {
    fontSize: 24,
    marginBottom: theme.spacing.xs,
  },
  optionTitle: {
    ...theme.typography.caption,
    color: theme.colors.text.primary,
  },
  inputSection: {
    marginTop: theme.spacing.lg,
  },
  inputLabel: {
    ...theme.typography.caption,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  textInput: {
    height: 56,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.lg,
    ...theme.typography.body,
    color: theme.colors.text.primary,
    borderWidth: 1,
    borderColor: theme.colors.gray[700],
  },
  securitySection: {
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
  },
  securityText: {
    ...theme.typography.small,
    color: theme.colors.text.secondary,
  },
  bottomSection: {
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
    backgroundColor: theme.colors.background,
  },
})