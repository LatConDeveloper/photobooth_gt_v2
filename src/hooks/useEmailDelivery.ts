import { useState } from 'react'

// TODO: Configure AWS SES SDK
// import AWS from 'aws-sdk'

export interface EmailDeliveryOptions {
  toEmail: string
  subject: string
  message: string
  photoUrls: string[]
  eventName?: string
}

export const useEmailDelivery = () => {
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [deliveryStatus, setDeliveryStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')

  // TODO: Initialize AWS SES
  // AWS.config.update({
  //   accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  //   secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  //   region: process.env.AWS_REGION
  // })
  // const ses = new AWS.SES({ apiVersion: '2010-12-01' })

  const sendPhotos = async (options: EmailDeliveryOptions): Promise<boolean> => {
    setSending(true)
    setDeliveryStatus('sending')
    setError(null)

    try {
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(options.toEmail)) {
        throw new Error('Invalid email address format')
      }

      // Generate HTML email template
      const htmlContent = generateEmailHTML(options)

      // TODO: Send email with AWS SES
      // const params = {
      //   Destination: {
      //     ToAddresses: [options.toEmail]
      //   },
      //   Message: {
      //     Body: {
      //       Html: {
      //         Charset: 'UTF-8',
      //         Data: htmlContent
      //       },
      //       Text: {
      //         Charset: 'UTF-8',
      //         Data: options.message
      //       }
      //     },
      //     Subject: {
      //       Charset: 'UTF-8',
      //       Data: options.subject
      //     }
      //   },
      //   Source: process.env.FROM_EMAIL
      // }
      
      // const result = await ses.sendEmail(params).promise()

      // Simulate email sending
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      console.log('Email sent to:', options.toEmail)
      console.log('Photos:', options.photoUrls)
      
      setSending(false)
      setDeliveryStatus('sent')
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Email delivery failed'
      setError(errorMessage)
      setSending(false)
      setDeliveryStatus('failed')
      return false
    }
  }

  const generateEmailHTML = (options: EmailDeliveryOptions): string => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Your PhotoBooth Photos</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .photos { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; }
          .photo { text-align: center; }
          .photo img { max-width: 100%; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
          .footer { text-align: center; margin-top: 30px; font-size: 14px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Your PhotoBooth Photos</h1>
            ${options.eventName ? `<p>From: ${options.eventName}</p>` : ''}
          </div>
          
          <p>${options.message}</p>
          
          <div class="photos">
            ${options.photoUrls.map((url, index) => `
              <div class="photo">
                <img src="${url}" alt="Photo ${index + 1}" />
                <p><a href="${url}" download>Download Photo ${index + 1}</a></p>
              </div>
            `).join('')}
          </div>
          
          <div class="footer">
            <p>Thank you for using PhotoBooth Pro!</p>
            <p>These photos will be available for download for 30 days.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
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
    validateEmail,
    resetStatus
  }
}