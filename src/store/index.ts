import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authSlice, AuthSlice } from './slices/authSlice';
import { appSlice, AppSlice } from './slices/appSlice';
import { voucherSlice, VoucherSlice } from './slices/voucherSlice';
import { childSlice, ChildSlice } from './slices/childSlice';
import { routeSlice, RouteSlice } from './slices/routeSlice';
import { notificationSlice, NotificationSlice } from './slices/notificationSlice';
import { paymentSlice, PaymentSlice } from './slices/paymentSlice';
import { offlineSlice, OfflineSlice } from './slices/offlineSlice';

// Combined store type
export interface AppStore extends 
  AuthSlice,
  AppSlice,
  VoucherSlice,
  ChildSlice,
  RouteSlice,
  NotificationSlice,
  PaymentSlice,
  OfflineSlice {}

// Create the main store
export const useAppStore = create<AppStore>()(
  persist(
    (...a) => ({
      // Auth slice
      ...authSlice(...a),
      
      // App slice
      ...appSlice(...a),
      
      // Voucher slice
      ...voucherSlice(...a),
      
      // Child slice
      ...childSlice(...a),
      
      // Route slice
      ...routeSlice(...a),
      
      // Notification slice
      ...notificationSlice(...a),
      
      // Payment slice
      ...paymentSlice(...a),
      
      // Offline slice
      ...offlineSlice(...a),
    }),
    {
      name: 'krive-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        // Only persist these slices
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        theme: state.theme,
        language: state.language,
        userPreferences: state.userPreferences,
        offlineData: state.offlineData,
        lastSync: state.lastSync,
      }),
    }
  )
);

// Export individual slice hooks
export const useAuthStore = () => {
  const store = useAppStore();
  return {
    user: store.user,
    isAuthenticated: store.isAuthenticated,
    isLoading: store.isLoading,
    error: store.error,
    login: store.login,
    register: store.register,
    logout: store.logout,
    setUser: store.setUser,
    clearUser: store.clearUser,
    setLoading: store.setLoading,
    setError: store.setError,
    clearError: store.clearError,
    refreshToken: store.refreshToken,
    updateUserProfile: store.updateUserProfile,
  };
};

export const useAppState = () => {
  const store = useAppStore();
  return {
    theme: store.theme,
    language: store.language,
    userPreferences: store.userPreferences,
    schools: store.schools,
    providers: store.providers,
    selectedSchool: store.selectedSchool,
    selectedProvider: store.selectedProvider,
    setTheme: store.setTheme,
    setLanguage: store.setLanguage,
    setUserPreferences: store.setUserPreferences,
    fetchSchools: store.fetchSchools,
    fetchProviders: store.fetchProviders,
    setSelectedSchool: store.setSelectedSchool,
    setSelectedProvider: store.setSelectedProvider,
  };
};

export const useVoucherStore = () => {
  const store = useAppStore();
  return {
    vouchers: store.vouchers,
    products: store.products,
    selectedVoucher: store.selectedVoucher,
    isLoading: store.isLoading,
    error: store.error,
    fetchVouchers: store.fetchVouchers,
    fetchProducts: store.fetchProducts,
    createVoucher: store.createVoucher,
    getVoucher: store.getVoucher,
    transferVoucher: store.transferVoucher,
    requestRefund: store.requestRefund,
    setSelectedVoucher: store.setSelectedVoucher,
    clearError: store.clearError,
  };
};

export const useChildStore = () => {
  const store = useAppStore();
  return {
    children: store.children,
    selectedChild: store.selectedChild,
    isLoading: store.isLoading,
    error: store.error,
    fetchChildren: store.fetchChildren,
    createChild: store.createChild,
    updateChild: store.updateChild,
    deleteChild: store.deleteChild,
    setSelectedChild: store.setSelectedChild,
    clearError: store.clearError,
  };
};

export const useRouteStore = () => {
  const store = useAppStore();
  return {
    routes: store.routes,
    currentSession: store.currentSession,
    isLoading: store.isLoading,
    error: store.error,
    fetchRoutes: store.fetchRoutes,
    getRoute: store.getRoute,
    startSession: store.startSession,
    endSession: store.endSession,
    setCurrentSession: store.setCurrentSession,
    clearError: store.clearError,
  };
};

export const useNotificationStore = () => {
  const store = useAppStore();
  return {
    notifications: store.notifications,
    unreadCount: store.unreadCount,
    isLoading: store.isLoading,
    error: store.error,
    fetchNotifications: store.fetchNotifications,
    markAsRead: store.markAsRead,
    markAllAsRead: store.markAllAsRead,
    addNotification: store.addNotification,
    clearNotifications: store.clearNotifications,
    clearError: store.clearError,
  };
};

export const usePaymentStore = () => {
  const store = useAppStore();
  return {
    payments: store.payments,
    currentPayment: store.currentPayment,
    isLoading: store.isLoading,
    error: store.error,
    fetchPayments: store.fetchPayments,
    createPayment: store.createPayment,
    getPayment: store.getPayment,
    setCurrentPayment: store.setCurrentPayment,
    clearError: store.clearError,
  };
};

export const useOfflineStore = () => {
  const store = useAppStore();
  return {
    offlineData: store.offlineData,
    lastSync: store.lastSync,
    isOnline: store.isOnline,
    syncData: store.syncData,
    setOfflineData: store.setOfflineData,
    setLastSync: store.setLastSync,
    setIsOnline: store.setIsOnline,
  };
};
