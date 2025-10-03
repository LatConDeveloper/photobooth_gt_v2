import AWS from 'aws-sdk'

export class EmailService {
  private ses: AWS.SES

  constructor() {
    AWS.config.update({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'us-east-1',
    })

    this.ses = new AWS.SES()
  }

  async sendPhotoEmail(
    toEmail: string, 
    photoUrls: string[], 
    sessionId: string
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const htmlBody = this.generatePhotoEmailHtml(photoUrls, sessionId)
      const textBody = this.generatePhotoEmailText(photoUrls, sessionId)

      const params: AWS.SES.SendEmailRequest = {
        Source: process.env.AWS_SES_FROM_EMAIL!,
        Destination: {
          ToAddresses: [toEmail],
        },
        Message: {
          Subject: {
            Data: 'Your PhotoBooth Pro Photos 📸',
            Charset: 'UTF-8',
          },
          Body: {
            Html: {
              Data: htmlBody,
              Charset: 'UTF-8',
            },
            Text: {
              Data: textBody,
              Charset: 'UTF-8',
            },
          },
        },
      }

      const result = await this.ses.sendEmail(params).promise()
      
      return {
        success: true,
        messageId: result.MessageId,
      }
    } catch (error) {
      console.error('Email sending failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  private generatePhotoEmailHtml(photoUrls: string[], sessionId: string): string {
    const photoGallery = photoUrls
      .map(url => `<img src="${url}" alt="Your Photo" style="max-width: 300px; margin: 10px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">`)
      .join('\n')

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Your PhotoBooth Pro Photos</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .photo-gallery { text-align: center; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
            .cta-button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>📸 Your PhotoBooth Pro Photos</h1>
            <p>Thanks for using PhotoBooth Pro!</p>
          </div>
          <div class="content">
            <p>Hi there!</p>
            <p>Your photos from session <strong>#${sessionId.slice(-8)}</strong> are ready! We hope you love them as much as we do.</p>
            
            <div class="photo-gallery">
              ${photoGallery}
            </div>
            
            <p>You can download these photos by right-clicking and selecting "Save image as..." or by clicking the links above.</p>
            
            <p><strong>Share the fun!</strong> Don't forget to tag us on social media when you share your photos.</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="#" class="cta-button">Visit Our Website</a>
              <a href="#" class="cta-button">Follow Us</a>
            </div>
          </div>
          <div class="footer">
            <p>PhotoBooth Pro - Creating Amazing Memories<br>
            This email was sent automatically. Please do not reply to this email.</p>
          </div>
        </body>
      </html>
    `
  }

  private generatePhotoEmailText(photoUrls: string[], sessionId: string): string {
    const photoLinks = photoUrls
      .map((url, index) => `Photo ${index + 1}: ${url}`)
      .join('\n')

    return `
PhotoBooth Pro - Your Photos Are Ready! 📸

Hi there!

Your photos from session #${sessionId.slice(-8)} are ready! We hope you love them as much as we do.

Your Photos:
${photoLinks}

You can download these photos by copying and pasting the links above into your browser.

Share the fun! Don't forget to tag us on social media when you share your photos.

PhotoBooth Pro - Creating Amazing Memories
This email was sent automatically. Please do not reply to this email.
    `.trim()
  }

  async sendTestEmail(toEmail: string): Promise<{ success: boolean; error?: string }> {
    try {
      const params: AWS.SES.SendEmailRequest = {
        Source: process.env.AWS_SES_FROM_EMAIL!,
        Destination: {
          ToAddresses: [toEmail],
        },
        Message: {
          Subject: {
            Data: 'PhotoBooth Pro - Test Email',
            Charset: 'UTF-8',
          },
          Body: {
            Text: {
              Data: 'This is a test email from PhotoBooth Pro backend service.',
              Charset: 'UTF-8',
            },
          },
        },
      }

      await this.ses.sendEmail(params).promise()
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }
}

export const emailService = new EmailService()