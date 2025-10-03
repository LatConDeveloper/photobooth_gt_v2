import Stripe from 'stripe'

export class PaymentService {
  private stripe: Stripe

  constructor() {
    const secretKey = process.env.STRIPE_SECRET_KEY!
    this.stripe = new Stripe(secretKey, {
      apiVersion: '2023-10-16',
    })
  }

  async createPaymentIntent(
    amount: number, // in cents
    currency: string = 'usd',
    metadata: Record<string, string> = {}
  ): Promise<{ success: boolean; paymentIntent?: Stripe.PaymentIntent; error?: string }> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount,
        currency,
        metadata: {
          source: 'photobooth-pro',
          ...metadata,
        },
        automatic_payment_methods: {
          enabled: true,
        },
      })

      return {
        success: true,
        paymentIntent,
      }
    } catch (error) {
      console.error('Payment intent creation failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  async confirmPaymentIntent(
    paymentIntentId: string
  ): Promise<{ success: boolean; paymentIntent?: Stripe.PaymentIntent; error?: string }> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.confirm(paymentIntentId)

      return {
        success: true,
        paymentIntent,
      }
    } catch (error) {
      console.error('Payment confirmation failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  async getPaymentIntent(
    paymentIntentId: string
  ): Promise<{ success: boolean; paymentIntent?: Stripe.PaymentIntent; error?: string }> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId)

      return {
        success: true,
        paymentIntent,
      }
    } catch (error) {
      console.error('Payment intent retrieval failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  async refundPayment(
    paymentIntentId: string,
    amount?: number // in cents, optional for partial refund
  ): Promise<{ success: boolean; refund?: Stripe.Refund; error?: string }> {
    try {
      const refundData: Stripe.RefundCreateParams = {
        payment_intent: paymentIntentId,
      }

      if (amount) {
        refundData.amount = amount
      }

      const refund = await this.stripe.refunds.create(refundData)

      return {
        success: true,
        refund,
      }
    } catch (error) {
      console.error('Refund failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  async handleWebhook(
    payload: string,
    signature: string
  ): Promise<{ success: boolean; event?: Stripe.Event; error?: string }> {
    try {
      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!
      const event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret)

      return {
        success: true,
        event,
      }
    } catch (error) {
      console.error('Webhook verification failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  async createDemoPaymentIntent(
    sessionId: string,
    orderTotal: number
  ): Promise<{ success: boolean; paymentIntent?: Stripe.PaymentIntent; error?: string }> {
    // For demo mode, create a payment intent for $0.01
    return this.createPaymentIntent(
      1, // $0.01 in cents
      'usd',
      {
        session_id: sessionId,
        demo_mode: 'true',
        original_amount: orderTotal.toString(),
      }
    )
  }

  calculateOrderTotal(
    photoPrice: number,
    printPrice: number,
    printQuantity: number = 0
  ): number {
    // Returns total in cents
    const photoTotal = Math.round(photoPrice * 100)
    const printTotal = Math.round(printPrice * printQuantity * 100)
    return photoTotal + printTotal
  }

  formatCurrency(amountInCents: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amountInCents / 100)
  }
}

export const paymentService = new PaymentService()