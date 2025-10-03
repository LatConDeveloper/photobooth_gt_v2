import twilio from 'twilio'

export class SMSService {
  private client: twilio.Twilio

  constructor() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID!
    const authToken = process.env.TWILIO_AUTH_TOKEN!
    
    this.client = twilio(accountSid, authToken)
  }

  async sendPhotoSMS(
    toPhone: string, 
    photoUrls: string[], 
    sessionId: string
  ): Promise<{ success: boolean; messageSid?: string; error?: string }> {
    try {
      // Format phone number (ensure it starts with +)
      const formattedPhone = toPhone.startsWith('+') ? toPhone : `+1${toPhone.replace(/\D/g, '')}`
      
      const message = this.generatePhotoSMSText(photoUrls, sessionId)

      const result = await this.client.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER!,
        to: formattedPhone,
      })

      return {
        success: true,
        messageSid: result.sid,
      }
    } catch (error) {
      console.error('SMS sending failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  private generatePhotoSMSText(photoUrls: string[], sessionId: string): string {
    const shortSessionId = sessionId.slice(-8)
    
    if (photoUrls.length === 1) {
      return `📸 Your PhotoBooth Pro photo is ready! Session #${shortSessionId}\n\nDownload: ${photoUrls[0]}\n\nThanks for using PhotoBooth Pro!`
    }

    const photoList = photoUrls
      .map((url, index) => `Photo ${index + 1}: ${url}`)
      .join('\n')

    return `📸 Your PhotoBooth Pro photos are ready! Session #${shortSessionId}\n\n${photoList}\n\nThanks for using PhotoBooth Pro!`
  }

  async sendTestSMS(toPhone: string): Promise<{ success: boolean; error?: string }> {
    try {
      const formattedPhone = toPhone.startsWith('+') ? toPhone : `+1${toPhone.replace(/\D/g, '')}`
      
      await this.client.messages.create({
        body: 'This is a test message from PhotoBooth Pro backend service.',
        from: process.env.TWILIO_PHONE_NUMBER!,
        to: formattedPhone,
      })

      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  async sendAdminAlert(message: string): Promise<{ success: boolean; error?: string }> {
    try {
      // This would send to a configured admin phone number
      const adminPhone = process.env.ADMIN_PHONE_NUMBER
      if (!adminPhone) {
        return { success: false, error: 'Admin phone number not configured' }
      }

      await this.client.messages.create({
        body: `🚨 PhotoBooth Pro Alert: ${message}`,
        from: process.env.TWILIO_PHONE_NUMBER!,
        to: adminPhone,
      })

      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  validatePhoneNumber(phone: string): boolean {
    // Basic phone number validation
    const phoneRegex = /^\+?[1-9]\d{1,14}$/
    return phoneRegex.test(phone.replace(/\D/g, ''))
  }
}

export const smsService = new SMSService()