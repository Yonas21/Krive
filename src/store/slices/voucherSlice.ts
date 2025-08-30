import { StateCreator } from 'zustand';
import { Voucher, Product, CreateVoucherRequest, TransferVoucherRequest, RefundRequest } from '../../types';

export interface VoucherSlice {
  // State
  vouchers: Voucher[];
  products: Product[];
  selectedVoucher: Voucher | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchVouchers: () => Promise<void>;
  fetchProducts: (schoolId?: string) => Promise<void>;
  createVoucher: (request: CreateVoucherRequest) => Promise<Voucher>;
  getVoucher: (voucherId: string) => Promise<Voucher>;
  transferVoucher: (request: TransferVoucherRequest) => Promise<void>;
  requestRefund: (request: RefundRequest) => Promise<void>;
  setSelectedVoucher: (voucher: Voucher | null) => void;
  clearError: () => void;
}

export const voucherSlice: StateCreator<VoucherSlice> = (set, get) => ({
  // Initial state
  vouchers: [],
  products: [],
  selectedVoucher: null,
  isLoading: false,
  error: null,

  // Actions
  fetchVouchers: async () => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // const response = await voucherService.getVouchers();
      
      // Mock data for now
      const mockVouchers: Voucher[] = [
        {
          voucherId: 'voucher-1',
          productId: 'product-1',
          purchaserUid: 'parent-123',
          assigneeChildId: 'child-1',
          state: 'active',
          rideBalance: 20,
          validFrom: new Date('2024-01-01'),
          validTo: new Date('2024-01-31'),
          routeId: 'route-1',
          policy: {
            allowOffline: true,
            gracePeriod: 15,
            maxDailyRides: 2,
          },
          transferHistory: [],
          checksum: 'abc123',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date(),
        },
        {
          voucherId: 'voucher-2',
          productId: 'product-2',
          purchaserUid: 'parent-123',
          assigneeChildId: 'child-2',
          state: 'partially_used',
          rideBalance: 8,
          validFrom: new Date('2024-01-01'),
          validTo: new Date('2024-01-31'),
          routeId: 'route-2',
          policy: {
            allowOffline: true,
            gracePeriod: 15,
            maxDailyRides: 2,
          },
          transferHistory: [],
          checksum: 'def456',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date(),
        },
        {
          voucherId: 'voucher-3',
          productId: 'product-3',
          purchaserUid: 'parent-123',
          assigneeChildId: 'child-3',
          state: 'expired',
          rideBalance: 0,
          validFrom: new Date('2023-12-01'),
          validTo: new Date('2023-12-31'),
          routeId: 'route-1',
          policy: {
            allowOffline: true,
            gracePeriod: 15,
            maxDailyRides: 2,
          },
          transferHistory: [],
          checksum: 'ghi789',
          createdAt: new Date('2023-12-01'),
          updatedAt: new Date(),
        },
        {
          voucherId: 'voucher-4',
          productId: 'product-1',
          purchaserUid: 'parent-123',
          assigneeChildId: 'child-1',
          state: 'pending_payment',
          rideBalance: 30,
          validFrom: new Date('2024-02-01'),
          validTo: new Date('2024-02-29'),
          routeId: 'route-1',
          policy: {
            allowOffline: true,
            gracePeriod: 15,
            maxDailyRides: 2,
          },
          transferHistory: [],
          checksum: 'jkl012',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      set({ vouchers: mockVouchers, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch vouchers',
      });
    }
  },

  fetchProducts: async (schoolId?: string) => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // const response = await productService.getProducts(schoolId);
      
      // Mock data for now
      const mockProducts: Product[] = [
        {
          productId: 'product-1',
          type: 'daily_return',
          title: 'Monthly Pass',
          description: 'Unlimited rides for 30 days',
          rideCount: 60,
          validityDays: 30,
          price: 1500,
          currency: 'ETB',
          schoolId: 'school-1',
          routeId: 'route-1',
          constraints: {
            maxTransfers: 2,
            allowSiblingTransfer: true,
            refundPolicy: {
              allowed: true,
              percentage: 80,
              conditions: ['Within 7 days of purchase'],
            },
          },
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          productId: 'product-2',
          type: 'one_way',
          title: 'One-Way Pass',
          description: 'Single trip voucher',
          rideCount: 1,
          validityDays: 7,
          price: 50,
          currency: 'ETB',
          schoolId: 'school-1',
          routeId: 'route-2',
          constraints: {
            maxTransfers: 0,
            allowSiblingTransfer: false,
            refundPolicy: {
              allowed: false,
              percentage: 0,
              conditions: [],
            },
          },
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          productId: 'product-3',
          type: 'monthly_pass',
          title: 'Premium Monthly Pass',
          description: 'Premium monthly pass with extended validity',
          rideCount: 90,
          validityDays: 45,
          price: 2000,
          currency: 'ETB',
          schoolId: 'school-1',
          routeId: 'route-1',
          constraints: {
            maxTransfers: 3,
            allowSiblingTransfer: true,
            refundPolicy: {
              allowed: true,
              percentage: 90,
              conditions: ['Within 14 days of purchase'],
            },
          },
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      set({ products: mockProducts, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch products',
      });
    }
  },

  createVoucher: async (request: CreateVoucherRequest) => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // const response = await voucherService.createVoucher(request);
      
      // Mock response for now
      const mockVoucher: Voucher = {
        voucherId: `voucher-${Date.now()}`,
        productId: request.productId,
        purchaserUid: 'user-123', // Get from auth state
        assigneeChildId: request.childId,
        state: 'pending_payment',
        rideBalance: 20,
        validFrom: new Date(),
        validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        routeId: 'route-1',
        policy: {
          allowOffline: true,
          gracePeriod: 15,
          maxDailyRides: 2,
        },
        transferHistory: [],
        checksum: 'abc123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      set({ 
        vouchers: [...get().vouchers, mockVoucher],
        isLoading: false 
      });

      return mockVoucher;
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to create voucher',
      });
      throw error;
    }
  },

  getVoucher: async (voucherId: string) => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // const response = await voucherService.getVoucher(voucherId);
      
      const voucher = get().vouchers.find(v => v.voucherId === voucherId);
      if (!voucher) {
        throw new Error('Voucher not found');
      }

      set({ selectedVoucher: voucher, isLoading: false });
      return voucher;
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to get voucher',
      });
      throw error;
    }
  },

  transferVoucher: async (request: TransferVoucherRequest) => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // await voucherService.transferVoucher(request);
      
      // Update local state
      const { vouchers } = get();
      const voucherIndex = vouchers.findIndex(v => v.voucherId === request.voucherId);
      
      if (voucherIndex !== -1) {
        const updatedVouchers = [...vouchers];
        const voucher = updatedVouchers[voucherIndex];
        
        voucher.assigneeChildId = request.toChildId;
        voucher.rideBalance = request.ridesToTransfer;
        voucher.transferHistory.push({
          fromChildId: request.fromChildId,
          toChildId: request.toChildId,
          ridesTransferred: request.ridesToTransfer,
          timestamp: new Date(),
          reason: request.reason,
        });
        voucher.updatedAt = new Date();
        
        set({ vouchers: updatedVouchers, isLoading: false });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to transfer voucher',
      });
      throw error;
    }
  },

  requestRefund: async (request: RefundRequest) => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // await voucherService.requestRefund(request);
      
      // Update local state
      const { vouchers } = get();
      const voucherIndex = vouchers.findIndex(v => v.voucherId === request.voucherId);
      
      if (voucherIndex !== -1) {
        const updatedVouchers = [...vouchers];
        const voucher = updatedVouchers[voucherIndex];
        
        voucher.state = 'refunded';
        voucher.updatedAt = new Date();
        
        set({ vouchers: updatedVouchers, isLoading: false });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to request refund',
      });
      throw error;
    }
  },

  setSelectedVoucher: (voucher: Voucher | null) => {
    set({ selectedVoucher: voucher });
  },

  clearError: () => {
    set({ error: null });
  },
});

// Hook for easier access to voucher state
export const useVoucherStore = (state: any) => ({
  vouchers: state.vouchers,
  products: state.products,
  selectedVoucher: state.selectedVoucher,
  isLoading: state.isLoading,
  error: state.error,
  fetchVouchers: state.fetchVouchers,
  fetchProducts: state.fetchProducts,
  createVoucher: state.createVoucher,
  getVoucher: state.getVoucher,
  transferVoucher: state.transferVoucher,
  requestRefund: state.requestRefund,
  setSelectedVoucher: state.setSelectedVoucher,
  clearError: state.clearError,
});
