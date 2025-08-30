import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Notification } from '../types';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export class NotificationService {
  private static instance: NotificationService;
  private expoPushToken: string | null = null;

  private constructor() {}

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  async initialize(): Promise<void> {
    try {
      // Request permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        throw new Error('Failed to get push token for push notification!');
      }

      // Get push token
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: 'your-expo-project-id', // Replace with your Expo project ID
      });
      
      this.expoPushToken = token.data;
      
      // Configure notification channels for Android
      if (Platform.OS === 'android') {
        await this.setupAndroidChannels();
      }

      // Set up notification listeners
      this.setupNotificationListeners();
      
    } catch (error) {
      console.error('Error initializing notifications:', error);
    }
  }

  private async setupAndroidChannels(): Promise<void> {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });

    await Notifications.setNotificationChannelAsync('ride-updates', {
      name: 'Ride Updates',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });

    await Notifications.setNotificationChannelAsync('payments', {
      name: 'Payment Notifications',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  private setupNotificationListeners(): void {
    // Handle notification received while app is running
    Notifications.addNotificationReceivedListener((notification) => {
      console.log('Notification received:', notification);
      // Handle notification data here
    });

    // Handle notification tapped
    Notifications.addNotificationResponseReceivedListener((response) => {
      console.log('Notification response:', response);
      // Handle notification tap here
    });
  }

  async scheduleLocalNotification(notification: {
    title: string;
    body: string;
    data?: any;
    channelId?: string;
    trigger?: Notifications.NotificationTriggerInput;
  }): Promise<string> {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: notification.title,
          body: notification.body,
          data: notification.data || {},
        },
        trigger: notification.trigger || null,
        channelId: notification.channelId || 'default',
      });
      
      return notificationId;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      throw error;
    }
  }

  async sendRideUpdateNotification(data: {
    title: string;
    body: string;
    rideId: string;
    type: 'pickup' | 'dropoff' | 'delay' | 'cancelled';
  }): Promise<void> {
    try {
      await this.scheduleLocalNotification({
        title: data.title,
        body: data.body,
        data: {
          type: 'ride_update',
          rideId: data.rideId,
          updateType: data.type,
        },
        channelId: 'ride-updates',
      });
    } catch (error) {
      console.error('Error sending ride update notification:', error);
    }
  }

  async sendPaymentNotification(data: {
    title: string;
    body: string;
    transactionId: string;
    amount: number;
    status: 'success' | 'failed';
  }): Promise<void> {
    try {
      await this.scheduleLocalNotification({
        title: data.title,
        body: data.body,
        data: {
          type: 'payment',
          transactionId: data.transactionId,
          amount: data.amount,
          status: data.status,
        },
        channelId: 'payments',
      });
    } catch (error) {
      console.error('Error sending payment notification:', error);
    }
  }

  async sendVoucherNotification(data: {
    title: string;
    body: string;
    voucherId: string;
    action: 'purchased' | 'expired' | 'low_balance';
  }): Promise<void> {
    try {
      await this.scheduleLocalNotification({
        title: data.title,
        body: data.body,
        data: {
          type: 'voucher',
          voucherId: data.voucherId,
          action: data.action,
        },
        channelId: 'default',
      });
    } catch (error) {
      console.error('Error sending voucher notification:', error);
    }
  }

  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Error cancelling notification:', error);
    }
  }

  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error cancelling all notifications:', error);
    }
  }

  async getBadgeCount(): Promise<number> {
    try {
      return await Notifications.getBadgeCountAsync();
    } catch (error) {
      console.error('Error getting badge count:', error);
      return 0;
    }
  }

  async setBadgeCount(count: number): Promise<void> {
    try {
      await Notifications.setBadgeCountAsync(count);
    } catch (error) {
      console.error('Error setting badge count:', error);
    }
  }

  getExpoPushToken(): string | null {
    return this.expoPushToken;
  }

  // Mock method for testing notifications
  async sendTestNotification(): Promise<void> {
    await this.scheduleLocalNotification({
      title: 'Test Notification',
      body: 'This is a test notification from Krive app!',
      data: { type: 'test' },
    });
  }
}

export const notificationService = NotificationService.getInstance();
