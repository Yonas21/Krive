import { StateCreator } from 'zustand';
import { Notification } from '../../types';

export interface NotificationSlice {
  // State
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchNotifications: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  addNotification: (notification: Notification) => void;
  clearNotifications: () => void;
  clearError: () => void;
}

export const notificationSlice: StateCreator<NotificationSlice> = (set, get) => ({
  // Initial state
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,

  // Actions
  fetchNotifications: async () => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // const response = await notificationService.getNotifications();
      
      // Mock data for now
      const mockNotifications: Notification[] = [
        {
          id: 'notif-1',
          userId: 'parent-123',
          type: 'pickup_validation',
          title: 'Pickup Confirmed',
          message: 'Abebe has been picked up at Bole stop',
          data: { childId: 'child-1', stopName: 'Bole', time: '07:15' },
          read: false,
          createdAt: new Date(),
        },
        {
          id: 'notif-2',
          userId: 'parent-123',
          type: 'payment_success',
          title: 'Payment Successful',
          message: 'Your voucher payment has been processed successfully',
          data: { voucherId: 'voucher-1', amount: 1500 },
          read: true,
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
        {
          id: 'notif-3',
          userId: 'parent-123',
          type: 'drop_validation',
          title: 'Drop-off Confirmed',
          message: 'Kidist has been dropped off at school',
          data: { childId: 'child-2', stopName: 'St. Mary School', time: '08:05' },
          read: false,
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        },
        {
          id: 'notif-4',
          userId: 'parent-123',
          type: 'late_bus',
          title: 'Bus Running Late',
          message: 'Route A bus is running 15 minutes late due to traffic',
          data: { routeId: 'route-1', delay: 15, estimatedTime: '07:45' },
          read: false,
          createdAt: new Date(Date.now() - 30 * 60 * 1000),
        },
        {
          id: 'notif-5',
          userId: 'parent-123',
          type: 'low_balance',
          title: 'Low Voucher Balance',
          message: 'Abebe\'s voucher has only 5 rides remaining',
          data: { childId: 'child-1', voucherId: 'voucher-1', remainingRides: 5 },
          read: true,
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        },
        {
          id: 'notif-6',
          userId: 'parent-123',
          type: 'expiry_warning',
          title: 'Voucher Expiring Soon',
          message: 'Kidist\'s voucher expires in 3 days',
          data: { childId: 'child-2', voucherId: 'voucher-2', expiryDate: '2024-01-31' },
          read: false,
          createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
        },
        {
          id: 'notif-7',
          userId: 'parent-123',
          type: 'route_change',
          title: 'Route Change Notice',
          message: 'Route A pickup time has been changed to 07:15 AM',
          data: { routeId: 'route-1', oldTime: '07:00', newTime: '07:15' },
          read: true,
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        },
        {
          id: 'notif-8',
          userId: 'parent-123',
          type: 'refund_processed',
          title: 'Refund Processed',
          message: 'Your refund of ETB 1200 has been processed',
          data: { voucherId: 'voucher-3', amount: 1200, reason: 'Expired voucher' },
          read: true,
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      ];

      const unreadCount = mockNotifications.filter(n => !n.read).length;

      set({ notifications: mockNotifications, unreadCount, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch notifications',
      });
    }
  },

  markAsRead: async (notificationId: string) => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // await notificationService.markAsRead(notificationId);
      
      // Update local state
      const { notifications } = get();
      const updatedNotifications = notifications.map(n => 
        n.id === notificationId ? { ...n, read: true } : n
      );
      
      const unreadCount = updatedNotifications.filter(n => !n.read).length;

      set({ notifications: updatedNotifications, unreadCount, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to mark notification as read',
      });
      throw error;
    }
  },

  markAllAsRead: async () => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // await notificationService.markAllAsRead();
      
      // Update local state
      const { notifications } = get();
      const updatedNotifications = notifications.map(n => ({ ...n, read: true }));

      set({ notifications: updatedNotifications, unreadCount: 0, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to mark all notifications as read',
      });
      throw error;
    }
  },

  addNotification: (notification: Notification) => {
    const { notifications } = get();
    const updatedNotifications = [notification, ...notifications];
    const unreadCount = updatedNotifications.filter(n => !n.read).length;

    set({ notifications: updatedNotifications, unreadCount });
  },

  clearNotifications: () => {
    set({ notifications: [], unreadCount: 0 });
  },

  clearError: () => {
    set({ error: null });
  },
});

// Hook for easier access to notification state
export const useNotificationStore = (state: any) => ({
  notifications: state.notifications,
  unreadCount: state.unreadCount,
  isLoading: state.isLoading,
  error: state.error,
  fetchNotifications: state.fetchNotifications,
  markAsRead: state.markAsRead,
  markAllAsRead: state.markAllAsRead,
  addNotification: state.addNotification,
  clearNotifications: state.clearNotifications,
  clearError: state.clearError,
});
