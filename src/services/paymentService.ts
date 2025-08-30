import { PaymentMethod, PaymentRequest, PaymentResult } from '../types';

// Mock payment service - in real app, this would integrate with actual payment gateways
export class PaymentService {
  private static instance: PaymentService;

  private constructor() {}

  static getInstance(): PaymentService {
    if (!PaymentService.instance) {
      PaymentService.instance = new PaymentService();
    }
    return PaymentService.instance;
  }

  async processPayment(request: PaymentRequest): Promise<PaymentResult> {
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mock payment processing based on method
      switch (request.method) {
        case 'telebirr':
          return this.processTelebirrPayment(request);
        case 'mpesa':
          return this.processMPesaPayment(request);
        case 'card':
          return this.processCardPayment(request);
        default:
          throw new Error('Unsupported payment method');
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Payment failed',
        transactionId: null,
      };
    }
  }

  private async processTelebirrPayment(request: PaymentRequest): Promise<PaymentResult> {
    // Simulate Telebirr payment flow
    const transactionId = `TEL_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Simulate success/failure (90% success rate for demo)
    const isSuccess = Math.random() > 0.1;
    
    if (isSuccess) {
      return {
        success: true,
        transactionId,
        amount: request.amount,
        method: 'telebirr',
        timestamp: new Date().toISOString(),
      };
    } else {
      throw new Error('Telebirr payment failed. Please try again.');
    }
  }

  private async processMPesaPayment(request: PaymentRequest): Promise<PaymentResult> {
    // Simulate M-Pesa payment flow
    const transactionId = `MPESA_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Simulate success/failure (85% success rate for demo)
    const isSuccess = Math.random() > 0.15;
    
    if (isSuccess) {
      return {
        success: true,
        transactionId,
        amount: request.amount,
        method: 'mpesa',
        timestamp: new Date().toISOString(),
      };
    } else {
      throw new Error('M-Pesa payment failed. Please try again.');
    }
  }

  private async processCardPayment(request: PaymentRequest): Promise<PaymentResult> {
    // Simulate card payment flow
    const transactionId = `CARD_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Simulate success/failure (95% success rate for demo)
    const isSuccess = Math.random() > 0.05;
    
    if (isSuccess) {
      return {
        success: true,
        transactionId,
        amount: request.amount,
        method: 'card',
        timestamp: new Date().toISOString(),
      };
    } else {
      throw new Error('Card payment failed. Please check your card details.');
    }
  }

  async getPaymentMethods(): Promise<PaymentMethod[]> {
    // Return available payment methods
    return [
      {
        id: 'telebirr',
        name: 'Telebirr',
        description: 'Pay with Telebirr mobile money',
        icon: 'phone-portrait',
        isAvailable: true,
        processingFee: 0,
      },
      {
        id: 'mpesa',
        name: 'M-Pesa',
        description: 'Pay with M-Pesa mobile money',
        icon: 'phone-portrait',
        isAvailable: true,
        processingFee: 0,
      },
      {
        id: 'card',
        name: 'Credit/Debit Card',
        description: 'Pay with Visa, Mastercard, or other cards',
        icon: 'card',
        isAvailable: true,
        processingFee: 0.025, // 2.5% fee
      },
    ];
  }

  async validatePaymentMethod(methodId: string): Promise<boolean> {
    // Validate if payment method is available
    const methods = await this.getPaymentMethods();
    const method = methods.find(m => m.id === methodId);
    return method?.isAvailable || false;
  }

  async getTransactionHistory(): Promise<PaymentResult[]> {
    // Mock transaction history
    return [
      {
        success: true,
        transactionId: 'TEL_1234567890_abc123',
        amount: 500,
        method: 'telebirr',
        timestamp: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      },
      {
        success: true,
        transactionId: 'MPESA_1234567891_def456',
        amount: 1000,
        method: 'mpesa',
        timestamp: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
      },
    ];
  }
}

export const paymentService = PaymentService.getInstance();
