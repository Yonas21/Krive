import { StateCreator } from 'zustand';
import { Payment, PaymentForm } from '../../types';

export interface PaymentSlice {
  // State
  payments: Payment[];
  currentPayment: Payment | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchPayments: () => Promise<void>;
  createPayment: (paymentData: PaymentForm) => Promise<Payment>;
  getPayment: (paymentId: string) => Promise<Payment>;
  setCurrentPayment: (payment: Payment | null) => void;
  clearError: () => void;
}

export const paymentSlice: StateCreator<PaymentSlice> = (set, get) => ({
  // Initial state
  payments: [],
  currentPayment: null,
  isLoading: false,
  error: null,

  // Actions
  fetchPayments: async () => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // const response = await paymentService.getPayments();
      
      // Mock data for now
      const mockPayments: Payment[] = [
        {
          paymentId: 'payment-1',
          voucherId: 'voucher-1',
          amount: 1500,
          currency: 'ETB',
          method: 'telebirr',
          providerRef: 'TB123456789',
          status: 'completed',
          metadata: { phone: '+251911234567', transactionId: 'TB123456789' },
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
        {
          paymentId: 'payment-2',
          voucherId: 'voucher-2',
          amount: 50,
          currency: 'ETB',
          method: 'm_pesa',
          providerRef: 'MP987654321',
          status: 'completed',
          metadata: { phone: '+251922345678', transactionId: 'MP987654321' },
          createdAt: new Date('2024-01-05'),
          updatedAt: new Date('2024-01-05'),
        },
        {
          paymentId: 'payment-3',
          voucherId: 'voucher-3',
          amount: 2000,
          currency: 'ETB',
          method: 'card',
          providerRef: 'CARD456789123',
          status: 'completed',
          metadata: { cardType: 'visa', last4: '1234', transactionId: 'CARD456789123' },
          createdAt: new Date('2023-12-01'),
          updatedAt: new Date('2023-12-01'),
        },
        {
          paymentId: 'payment-4',
          voucherId: 'voucher-4',
          amount: 1500,
          currency: 'ETB',
          method: 'telebirr',
          providerRef: 'TB987654321',
          status: 'pending',
          metadata: { phone: '+251911234567', transactionId: 'TB987654321' },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          paymentId: 'payment-5',
          voucherId: 'voucher-5',
          amount: 1000,
          currency: 'ETB',
          method: 'bank_transfer',
          providerRef: 'BANK123456789',
          status: 'failed',
          metadata: { accountNumber: '1234567890', bankName: 'Commercial Bank of Ethiopia', reason: 'Insufficient funds' },
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        },
        {
          paymentId: 'payment-6',
          voucherId: 'voucher-6',
          amount: 500,
          currency: 'ETB',
          method: 'telebirr',
          providerRef: 'TB555666777',
          status: 'refunded',
          metadata: { phone: '+251933456789', transactionId: 'TB555666777', refundReason: 'Customer request' },
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        },
      ];

      set({ payments: mockPayments, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch payments',
      });
    }
  },

  createPayment: async (paymentData: PaymentForm) => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // const response = await paymentService.createPayment(paymentData);
      
      // Mock response for now
      const mockPayment: Payment = {
        paymentId: `payment-${Date.now()}`,
        voucherId: paymentData.voucherId,
        amount: paymentData.amount,
        currency: 'ETB',
        method: paymentData.method,
        providerRef: `REF${Date.now()}`,
        status: 'pending',
        metadata: paymentData.metadata,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      set({ 
        payments: [...get().payments, mockPayment],
        currentPayment: mockPayment,
        isLoading: false 
      });

      return mockPayment;
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to create payment',
      });
      throw error;
    }
  },

  getPayment: async (paymentId: string) => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // const response = await paymentService.getPayment(paymentId);
      
      const payment = get().payments.find(p => p.paymentId === paymentId);
      if (!payment) {
        throw new Error('Payment not found');
      }

      set({ currentPayment: payment, isLoading: false });
      return payment;
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to get payment',
      });
      throw error;
    }
  },

  setCurrentPayment: (payment: Payment | null) => {
    set({ currentPayment: payment });
  },

  clearError: () => {
    set({ error: null });
  },
});

// Hook for easier access to payment state
export const usePaymentStore = (state: any) => ({
  payments: state.payments,
  currentPayment: state.currentPayment,
  isLoading: state.isLoading,
  error: state.error,
  fetchPayments: state.fetchPayments,
  createPayment: state.createPayment,
  getPayment: state.getPayment,
  setCurrentPayment: state.setCurrentPayment,
  clearError: state.clearError,
});
