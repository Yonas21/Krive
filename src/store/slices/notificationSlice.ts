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
          userId: 'user-123',
          type: 'pickup_validation',
          title: 'Pickup Confirmed',
          message: 'Abebe has been picked up at Bole stop',
          data: { childId: 'child-1', stopName: 'Bole' },
          read: false,
          createdAt: new Date(),
        },
        {
          id: 'notif-2',
          userId: 'user-123',
          type: 'payment_success',
          title: 'Payment Successful',
          message: 'Your voucher payment has been processed',
          data: { voucherId: 'voucher-1', amount: 1500 },
          read: true,
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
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
