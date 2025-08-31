import React, { useEffect } from 'react';
import { useVoucherStore, usePaymentStore, useChildStore, useNotificationStore } from '../../store';

export const DataInitializer: React.FC = () => {
  const { fetchVouchers, fetchProducts } = useVoucherStore();
  const { fetchPayments } = usePaymentStore();
  const { fetchChildren } = useChildStore();
  const { fetchNotifications } = useNotificationStore();

  useEffect(() => {
    const initializeData = async () => {
      try {
        // Load mock data for demo purposes
        await Promise.all([
          fetchVouchers(),
          fetchProducts(),
          fetchPayments(),
          fetchChildren(),
          fetchNotifications(),
        ]);
      } catch (error) {
        console.error('Error initializing data:', error);
      }
    };

    initializeData();
  }, [fetchVouchers, fetchProducts, fetchPayments, fetchChildren, fetchNotifications]);

  return null; // This component doesn't render anything
};
