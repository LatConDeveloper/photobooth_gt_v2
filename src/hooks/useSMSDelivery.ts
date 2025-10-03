import { useState } from 'react'

// TODO: Install and configure Twilio SDK
// import twilio from 'twilio'

export interface SMSDeliveryOptions {
  phoneNumber: string
  message: string
  photoUrls: string[]
}

export const useSMSDelivery = () => {
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [deliveryStatus, setDeliveryStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')

  // TODO: Initialize Twilio client
  // const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)

  const sendPhotos = async (options: SMSDeliveryOptions): Promise<boolean> => {
    setSending(true)
    setDeliveryStatus('sending')
    setError(null)

    try {
      // Validate phone number format
      const phoneRegex = /^\+?1?[2-9][0-8][0-9][2-9][0-9]{6}$/
      if (!phoneRegex.test(options.phoneNumber.replace(/\D/g, ''))) {
        throw new Error('Invalid phone number format')
      }

      // TODO: Send SMS with Twilio
      // const message = await client.messages.create({
      //   body: `${options.message}\n\nView your photos: ${options.photoUrls.join(', ')}`,
      //   from: process.env.TWILIO_PHONE_NUMBER,
      //   to: options.phoneNumber,
      //   mediaUrl: options.photoUrls
      // })

      // Simulate SMS sending
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      console.log('SMS sent to:', options.phoneNumber)
      console.log('Photos:', options.photoUrls)
      
      setSending(false)
      setDeliveryStatus('sent')
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'SMS delivery failed'
      setError(errorMessage)
      setSending(false)
      setDeliveryStatus('failed')
      return false
    }
  }

  const validatePhoneNumber = (phoneNumber: string): boolean => {
    const phoneRegex = /^\+?1?[2-9][0-8][0-9][2-9][0-9]{6}$/
    return phoneRegex.test(phoneNumber.replace(/\D/g, ''))
  }

  const formatPhoneNumber = (phoneNumber: string): string => {
    const digits = phoneNumber.replace(/\D/g, '')
    if (digits.length === 10) {
      return `+1${digits}`
    }
    if (digits.length === 11 && digits.startsWith('1')) {
      return `+${digits}`
    }
    return phoneNumber
  }

  const resetStatus = () => {
    setDeliveryStatus('idle')
    setError(null)
  }

  return {
    sending,
    error,
    deliveryStatus,
    sendPhotos,
    validatePhoneNumber,
    formatPhoneNumber,
    resetStatus
  }
}