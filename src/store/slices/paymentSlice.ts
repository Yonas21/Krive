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
          metadata: { phone: '+251911234567' },
          createdAt: new Date(),
          updatedAt: new Date(),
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
