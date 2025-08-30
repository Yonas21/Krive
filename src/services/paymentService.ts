import { Platform } from 'react-native';

export interface PaymentMethod {
  id: string;
  type: 'telebirr' | 'm_pesa' | 'card' | 'bank_transfer' | 'cash';
  name: string;
  description: string;
  icon: string;
  isEnabled: boolean;
  processingFee?: number;
  processingTime?: string;
}

export interface PaymentRequest {
  id: string;
  amount: number;
  currency: string;
  description: string;
  customerPhone?: string;
  customerEmail?: string;
  customerName?: string;
  metadata?: Record<string, any>;
  paymentMethod: string;
  voucherId?: string;
  childId?: string;
}

export interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  providerRef?: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  message?: string;
  errorCode?: string;
  metadata?: Record<string, any>;
  timestamp: number;
}

export interface PaymentStatus {
  transactionId: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  amount: number;
  currency: string;
  providerRef?: string;
  message?: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface PaymentReceipt {
  transactionId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: string;
  timestamp: number;
  customerInfo: {
    name: string;
    phone?: string;
    email?: string;
  };
  voucherInfo?: {
    voucherId: string;
    productName: string;
    rides: number;
  };
  receiptNumber: string;
  qrCode?: string;
}

export interface PaymentConfig {
  telebirr: {
    merchantId: string;
    apiKey: string;
    apiSecret: string;
    callbackUrl: string;
  };
  mPesa: {
    consumerKey: string;
    consumerSecret: string;
    businessShortCode: string;
    passkey: string;
    environment: 'sandbox' | 'production';
  };
  card: {
    stripePublishableKey: string;
    stripeSecretKey: string;
  };
  bankTransfer: {
    accountNumber: string;
    accountName: string;
    bankName: string;
    swiftCode?: string;
  };
}

class PaymentService {
  private config: PaymentConfig;
  private paymentMethods: PaymentMethod[] = [
    {
      id: 'telebirr',
      type: 'telebirr',
      name: 'Telebirr',
      description: 'Pay with Telebirr mobile money',
      icon: 'phone-portrait',
      isEnabled: true,
      processingFee: 0,
      processingTime: 'Instant',
    },
    {
      id: 'm_pesa',
      type: 'm_pesa',
      name: 'M-Pesa',
      description: 'Pay with M-Pesa mobile money',
      icon: 'phone-portrait',
      isEnabled: true,
      processingFee: 0,
      processingTime: 'Instant',
    },
    {
      id: 'card',
      type: 'card',
      name: 'Credit/Debit Card',
      description: 'Pay with Visa, Mastercard, or other cards',
      icon: 'card',
      isEnabled: true,
      processingFee: 2.5,
      processingTime: '2-3 minutes',
    },
    {
      id: 'bank_transfer',
      type: 'bank_transfer',
      name: 'Bank Transfer',
      description: 'Direct bank transfer',
      icon: 'business',
      isEnabled: true,
      processingFee: 0,
      processingTime: '1-2 business days',
    },
    {
      id: 'cash',
      type: 'cash',
      name: 'Cash Payment',
      description: 'Pay with cash at our office',
      icon: 'cash',
      isEnabled: true,
      processingFee: 0,
      processingTime: 'Immediate',
    },
  ];

  constructor() {
    // Initialize with default config (replace with actual config)
    this.config = {
      telebirr: {
        merchantId: 'your-telebirr-merchant-id',
        apiKey: 'your-telebirr-api-key',
        apiSecret: 'your-telebirr-api-secret',
        callbackUrl: 'https://your-app.com/payment/callback',
      },
      mPesa: {
        consumerKey: 'your-mpesa-consumer-key',
        consumerSecret: 'your-mpesa-consumer-secret',
        businessShortCode: 'your-business-shortcode',
        passkey: 'your-mpesa-passkey',
        environment: 'sandbox',
      },
      card: {
        stripePublishableKey: 'your-stripe-publishable-key',
        stripeSecretKey: 'your-stripe-secret-key',
      },
      bankTransfer: {
        accountNumber: '1234567890',
        accountName: 'Krive Technologies',
        bankName: 'Commercial Bank of Ethiopia',
        swiftCode: 'CBETETAA',
      },
    };
  }

  async initialize(): Promise<boolean> {
    try {
      // Initialize payment gateways
      await this.initializePaymentGateways();
      console.log('Payment service initialized successfully');
      return true;
    } catch (error) {
      console.error('Error initializing payment service:', error);
      return false;
    }
  }

  private async initializePaymentGateways(): Promise<void> {
    // Initialize different payment gateways
    // In a real app, you would initialize SDKs here
    
    // Mock initialization
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  async processPayment(paymentRequest: PaymentRequest): Promise<PaymentResponse> {
    try {
      console.log('Processing payment:', paymentRequest);

      // Validate payment request
      if (!this.validatePaymentRequest(paymentRequest)) {
        return {
          success: false,
          status: 'failed',
          message: 'Invalid payment request',
          timestamp: Date.now(),
        };
      }

      // Process payment based on method
      switch (paymentRequest.paymentMethod) {
        case 'telebirr':
          return await this.processTelebirrPayment(paymentRequest);
        case 'm_pesa':
          return await this.processMPesaPayment(paymentRequest);
        case 'card':
          return await this.processCardPayment(paymentRequest);
        case 'bank_transfer':
          return await this.processBankTransferPayment(paymentRequest);
        case 'cash':
          return await this.processCashPayment(paymentRequest);
        default:
          return {
            success: false,
            status: 'failed',
            message: 'Unsupported payment method',
            timestamp: Date.now(),
          };
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      return {
        success: false,
        status: 'failed',
        message: 'Payment processing failed',
        errorCode: 'PROCESSING_ERROR',
        timestamp: Date.now(),
      };
    }
  }

  private validatePaymentRequest(request: PaymentRequest): boolean {
    if (!request.amount || request.amount <= 0) {
      return false;
    }
    if (!request.currency || request.currency !== 'ETB') {
      return false;
    }
    if (!request.description) {
      return false;
    }
    if (!request.paymentMethod) {
      return false;
    }
    return true;
  }

  private async processTelebirrPayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      // Mock Telebirr payment processing
      console.log('Processing Telebirr payment...');
      
      // Simulate API call to Telebirr
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate success/failure
      const isSuccess = Math.random() > 0.1; // 90% success rate
      
      if (isSuccess) {
        const transactionId = `TEL-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        return {
          success: true,
          transactionId,
          providerRef: `TEL${Date.now()}`,
          status: 'completed',
          message: 'Payment completed successfully',
          metadata: {
            paymentMethod: 'telebirr',
            customerPhone: request.customerPhone,
          },
          timestamp: Date.now(),
        };
      } else {
        return {
          success: false,
          status: 'failed',
          message: 'Payment failed. Please try again.',
          errorCode: 'TEL_001',
          timestamp: Date.now(),
        };
      }
    } catch (error) {
      console.error('Telebirr payment error:', error);
      return {
        success: false,
        status: 'failed',
        message: 'Telebirr payment processing failed',
        errorCode: 'TEL_ERROR',
        timestamp: Date.now(),
      };
    }
  }

  private async processMPesaPayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      console.log('Processing M-Pesa payment...');
      
      // Simulate API call to M-Pesa
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const isSuccess = Math.random() > 0.15; // 85% success rate
      
      if (isSuccess) {
        const transactionId = `MPESA-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        return {
          success: true,
          transactionId,
          providerRef: `MP${Date.now()}`,
          status: 'completed',
          message: 'M-Pesa payment completed successfully',
          metadata: {
            paymentMethod: 'm_pesa',
            customerPhone: request.customerPhone,
          },
          timestamp: Date.now(),
        };
      } else {
        return {
          success: false,
          status: 'failed',
          message: 'M-Pesa payment failed. Please check your balance.',
          errorCode: 'MP_001',
          timestamp: Date.now(),
        };
      }
    } catch (error) {
      console.error('M-Pesa payment error:', error);
      return {
        success: false,
        status: 'failed',
        message: 'M-Pesa payment processing failed',
        errorCode: 'MP_ERROR',
        timestamp: Date.now(),
      };
    }
  }

  private async processCardPayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      console.log('Processing card payment...');
      
      // Simulate Stripe payment processing
      await new Promise(resolve => setTimeout(resolve, 4000));
      
      const isSuccess = Math.random() > 0.05; // 95% success rate
      
      if (isSuccess) {
        const transactionId = `CARD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        return {
          success: true,
          transactionId,
          providerRef: `ST${Date.now()}`,
          status: 'completed',
          message: 'Card payment completed successfully',
          metadata: {
            paymentMethod: 'card',
            processingFee: this.getPaymentMethod('card')?.processingFee,
          },
          timestamp: Date.now(),
        };
      } else {
        return {
          success: false,
          status: 'failed',
          message: 'Card payment declined. Please check your card details.',
          errorCode: 'CARD_001',
          timestamp: Date.now(),
        };
      }
    } catch (error) {
      console.error('Card payment error:', error);
      return {
        success: false,
        status: 'failed',
        message: 'Card payment processing failed',
        errorCode: 'CARD_ERROR',
        timestamp: Date.now(),
      };
    }
  }

  private async processBankTransferPayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      console.log('Processing bank transfer payment...');
      
      const transactionId = `BANK-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      return {
        success: true,
        transactionId,
        providerRef: `BT${Date.now()}`,
        status: 'pending',
        message: 'Bank transfer initiated. Please complete the transfer.',
        metadata: {
          paymentMethod: 'bank_transfer',
          accountNumber: this.config.bankTransfer.accountNumber,
          accountName: this.config.bankTransfer.accountName,
          bankName: this.config.bankTransfer.bankName,
          swiftCode: this.config.bankTransfer.swiftCode,
        },
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error('Bank transfer error:', error);
      return {
        success: false,
        status: 'failed',
        message: 'Bank transfer processing failed',
        errorCode: 'BANK_ERROR',
        timestamp: Date.now(),
      };
    }
  }

  private async processCashPayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      console.log('Processing cash payment...');
      
      const transactionId = `CASH-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      return {
        success: true,
        transactionId,
        providerRef: `CS${Date.now()}`,
        status: 'pending',
        message: 'Cash payment pending. Please visit our office to complete payment.',
        metadata: {
          paymentMethod: 'cash',
          officeAddress: '123 Main Street, Addis Ababa, Ethiopia',
          officeHours: 'Monday-Friday: 8:00 AM - 6:00 PM',
        },
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error('Cash payment error:', error);
      return {
        success: false,
        status: 'failed',
        message: 'Cash payment processing failed',
        errorCode: 'CASH_ERROR',
        timestamp: Date.now(),
      };
    }
  }

  async checkPaymentStatus(transactionId: string): Promise<PaymentStatus> {
    try {
      console.log('Checking payment status for:', transactionId);
      
      // Simulate API call to check payment status
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock status check
      const statuses: Array<'pending' | 'completed' | 'failed' | 'cancelled'> = ['pending', 'completed', 'failed', 'cancelled'];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
      
      return {
        transactionId,
        status: randomStatus,
        amount: 1000, // Mock amount
        currency: 'ETB',
        providerRef: `REF${Date.now()}`,
        message: `Payment status: ${randomStatus}`,
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error('Error checking payment status:', error);
      throw error;
    }
  }

  async refundPayment(transactionId: string, amount?: number): Promise<PaymentResponse> {
    try {
      console.log('Processing refund for:', transactionId);
      
      // Simulate refund processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const refundId = `REFUND-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      return {
        success: true,
        transactionId: refundId,
        providerRef: `RF${Date.now()}`,
        status: 'completed',
        message: 'Refund processed successfully',
        metadata: {
          originalTransactionId: transactionId,
          refundAmount: amount,
        },
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error('Error processing refund:', error);
      return {
        success: false,
        status: 'failed',
        message: 'Refund processing failed',
        errorCode: 'REFUND_ERROR',
        timestamp: Date.now(),
      };
    }
  }

  generateReceipt(transactionId: string, paymentData: any): PaymentReceipt {
    const receiptNumber = `RCP-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    
    return {
      transactionId,
      amount: paymentData.amount,
      currency: paymentData.currency,
      paymentMethod: paymentData.paymentMethod,
      status: paymentData.status,
      timestamp: paymentData.timestamp,
      customerInfo: {
        name: paymentData.customerName || 'Customer',
        phone: paymentData.customerPhone,
        email: paymentData.customerEmail,
      },
      voucherInfo: paymentData.voucherInfo,
      receiptNumber,
      qrCode: `https://your-app.com/receipt/${receiptNumber}`,
    };
  }

  getPaymentMethods(): PaymentMethod[] {
    return this.paymentMethods.filter(method => method.isEnabled);
  }

  getPaymentMethod(methodId: string): PaymentMethod | undefined {
    return this.paymentMethods.find(method => method.id === methodId);
  }

  updatePaymentMethod(methodId: string, updates: Partial<PaymentMethod>): void {
    const methodIndex = this.paymentMethods.findIndex(method => method.id === methodId);
    if (methodIndex !== -1) {
      this.paymentMethods[methodIndex] = { ...this.paymentMethods[methodIndex], ...updates };
    }
  }

  calculateProcessingFee(amount: number, paymentMethod: string): number {
    const method = this.getPaymentMethod(paymentMethod);
    if (!method || !method.processingFee) {
      return 0;
    }
    
    if (method.processingFee <= 1) {
      // Fixed fee
      return method.processingFee;
    } else {
      // Percentage fee
      return (amount * method.processingFee) / 100;
    }
  }

  calculateTotalAmount(amount: number, paymentMethod: string): number {
    const processingFee = this.calculateProcessingFee(amount, paymentMethod);
    return amount + processingFee;
  }

  // Utility methods
  formatCurrency(amount: number, currency: string = 'ETB'): string {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  }

  validatePhoneNumber(phone: string): boolean {
    // Ethiopian phone number validation
    const phoneRegex = /^(\+251|0)?[79]\d{8}$/;
    return phoneRegex.test(phone);
  }

  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Test methods for development
  async testPayment(method: string): Promise<PaymentResponse> {
    const testRequest: PaymentRequest = {
      id: `test-${Date.now()}`,
      amount: 100,
      currency: 'ETB',
      description: 'Test payment',
      customerPhone: '+251912345678',
      customerName: 'Test Customer',
      paymentMethod: method,
    };

    return await this.processPayment(testRequest);
  }
}

export const paymentService = new PaymentService();
