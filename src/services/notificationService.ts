import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

export interface NotificationData {
  id: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  sound?: boolean;
  badge?: number;
  priority?: 'default' | 'normal' | 'high';
  category?: string;
  threadId?: string;
}

export interface NotificationChannel {
  id: string;
  name: string;
  description?: string;
  sound?: string;
  importance?: number;
  vibration?: boolean;
  lightColor?: string;
  lockscreenVisibility?: number;
  bypassDnd?: boolean;
}

export interface NotificationPreferences {
  push: boolean;
  sms: boolean;
  email: boolean;
  categories: {
    bus_updates: boolean;
    payments: boolean;
    emergencies: boolean;
    promotions: boolean;
    system: boolean;
  };
  quiet_hours: {
    enabled: boolean;
    start: string; // HH:mm format
    end: string; // HH:mm format
  };
}

export interface NotificationHistory {
  id: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  timestamp: number;
  read: boolean;
  actioned?: boolean;
  category: string;
}

class NotificationService {
  private expoPushToken: string | null = null;
  private notificationListener: Notifications.Subscription | null = null;
  private responseListener: Notifications.Subscription | null = null;
  private preferences: NotificationPreferences = {
    push: true,
    sms: false,
    email: false,
    categories: {
      bus_updates: true,
      payments: true,
      emergencies: true,
      promotions: false,
      system: true,
    },
    quiet_hours: {
      enabled: false,
      start: '22:00',
      end: '07:00',
    },
  };

  private notificationHistory: NotificationHistory[] = [];
  private eventListeners: ((notification: NotificationHistory) => void)[] = [];

  // Notification categories
  private readonly NOTIFICATION_CATEGORIES = {
    BUS_UPDATES: 'bus_updates',
    PAYMENTS: 'payments',
    EMERGENCIES: 'emergencies',
    PROMOTIONS: 'promotions',
    SYSTEM: 'system',
  };

  async initialize(): Promise<boolean> {
    try {
      // Configure notification behavior
      Notifications.setNotificationHandler({
        handleNotification: async (notification) => {
          return {
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: true,
          };
        },
      });

      // Request permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.error('Notification permission denied');
        return false;
      }

      // Get push token
      if (Device.isDevice) {
        this.expoPushToken = (await Notifications.getExpoPushTokenAsync({
          projectId: 'your-project-id', // Replace with your Expo project ID
        })).data;
        console.log('Expo push token:', this.expoPushToken);
      } else {
        console.log('Must use physical device for Push Notifications');
      }

      // Set up notification channels for Android
      if (Platform.OS === 'android') {
        await this.setupNotificationChannels();
      }

      // Set up notification listeners
      this.setupNotificationListeners();

      console.log('Notification service initialized successfully');
      return true;
    } catch (error) {
      console.error('Error initializing notification service:', error);
      return false;
    }
  }

  private async setupNotificationChannels(): Promise<void> {
    const channels: NotificationChannel[] = [
      {
        id: this.NOTIFICATION_CATEGORIES.BUS_UPDATES,
        name: 'Bus Updates',
        description: 'Notifications about bus arrivals, departures, and delays',
        sound: 'default',
        importance: Notifications.AndroidImportance.HIGH,
        vibration: true,
      },
      {
        id: this.NOTIFICATION_CATEGORIES.PAYMENTS,
        name: 'Payments',
        description: 'Payment confirmations and voucher updates',
        sound: 'default',
        importance: Notifications.AndroidImportance.DEFAULT,
        vibration: false,
      },
      {
        id: this.NOTIFICATION_CATEGORIES.EMERGENCIES,
        name: 'Emergencies',
        description: 'Emergency alerts and safety notifications',
        sound: 'default',
        importance: Notifications.AndroidImportance.HIGH,
        vibration: true,
        bypassDnd: true,
      },
      {
        id: this.NOTIFICATION_CATEGORIES.PROMOTIONS,
        name: 'Promotions',
        description: 'Special offers and promotional content',
        sound: 'default',
        importance: Notifications.AndroidImportance.LOW,
        vibration: false,
      },
      {
        id: this.NOTIFICATION_CATEGORIES.SYSTEM,
        name: 'System',
        description: 'System updates and maintenance notifications',
        sound: 'default',
        importance: Notifications.AndroidImportance.DEFAULT,
        vibration: false,
      },
    ];

    for (const channel of channels) {
      await Notifications.setNotificationChannelAsync(channel.id, {
        name: channel.name,
        description: channel.description,
        sound: channel.sound,
        importance: channel.importance,
        vibrationPattern: channel.vibration ? [0, 250, 250, 250] : undefined,
        lightColor: channel.lightColor,
        lockscreenVisibility: channel.lockscreenVisibility,
        bypassDnd: channel.bypassDnd,
      });
    }
  }

  private setupNotificationListeners(): void {
    // Listen for incoming notifications
    this.notificationListener = Notifications.addNotificationReceivedListener((notification) => {
      const notificationData: NotificationHistory = {
        id: notification.request.identifier,
        title: notification.request.content.title || '',
        body: notification.request.content.body || '',
        data: notification.request.content.data,
        timestamp: Date.now(),
        read: false,
        category: notification.request.content.data?.category || 'system',
      };

      this.addToHistory(notificationData);
      this.emitEvent(notificationData);
    });

    // Listen for notification responses (taps)
    this.responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
      const notificationId = response.notification.request.identifier;
      this.markAsRead(notificationId);
      this.handleNotificationAction(response);
    });
  }

  async scheduleLocalNotification(notification: NotificationData): Promise<string> {
    try {
      // Check if notification should be sent based on preferences and quiet hours
      if (!this.shouldSendNotification(notification)) {
        console.log('Notification blocked by preferences or quiet hours');
        return '';
      }

      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: notification.title,
          body: notification.body,
          data: notification.data,
          sound: notification.sound,
          badge: notification.badge,
          categoryIdentifier: notification.category,
          threadIdentifier: notification.threadId,
        },
        trigger: null, // Send immediately
      });

      console.log('Local notification scheduled:', identifier);
      return identifier;
    } catch (error) {
      console.error('Error scheduling local notification:', error);
      return '';
    }
  }

  async sendPushNotification(
    expoPushToken: string,
    notification: NotificationData
  ): Promise<boolean> {
    try {
      const message = {
        to: expoPushToken,
        sound: notification.sound ? 'default' : undefined,
        title: notification.title,
        body: notification.body,
        data: notification.data,
        badge: notification.badge,
        categoryId: notification.category,
        priority: notification.priority || 'default',
      };

      // In a real app, you would send this to your backend
      // which would then forward it to Expo's push service
      console.log('Push notification message:', message);
      
      // Mock API call to send push notification
      await this.mockSendPushNotification(message);
      
      return true;
    } catch (error) {
      console.error('Error sending push notification:', error);
      return false;
    }
  }

  private async mockSendPushNotification(message: any): Promise<void> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Push notification sent successfully');
  }

  async sendBulkNotifications(
    tokens: string[],
    notification: NotificationData
  ): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const token of tokens) {
      try {
        const result = await this.sendPushNotification(token, notification);
        if (result) {
          success++;
        } else {
          failed++;
        }
      } catch (error) {
        failed++;
        console.error('Error sending notification to token:', token, error);
      }
    }

    return { success, failed };
  }

  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      console.log('Notification cancelled:', notificationId);
    } catch (error) {
      console.error('Error cancelling notification:', error);
    }
  }

  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('All notifications cancelled');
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

  // Notification preferences management
  updatePreferences(preferences: Partial<NotificationPreferences>): void {
    this.preferences = { ...this.preferences, ...preferences };
    console.log('Notification preferences updated:', this.preferences);
  }

  getPreferences(): NotificationPreferences {
    return { ...this.preferences };
  }

  // Notification history management
  addToHistory(notification: NotificationHistory): void {
    this.notificationHistory.unshift(notification);
    
    // Keep only the last 100 notifications
    if (this.notificationHistory.length > 100) {
      this.notificationHistory = this.notificationHistory.slice(0, 100);
    }
  }

  getNotificationHistory(): NotificationHistory[] {
    return [...this.notificationHistory];
  }

  markAsRead(notificationId: string): void {
    const notification = this.notificationHistory.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
    }
  }

  markAllAsRead(): void {
    this.notificationHistory.forEach(notification => {
      notification.read = true;
    });
  }

  deleteNotification(notificationId: string): void {
    this.notificationHistory = this.notificationHistory.filter(
      n => n.id !== notificationId
    );
  }

  clearHistory(): void {
    this.notificationHistory = [];
  }

  // Event listeners
  addEventListener(listener: (notification: NotificationHistory) => void): void {
    this.eventListeners.push(listener);
  }

  removeEventListener(listener: (notification: NotificationHistory) => void): void {
    this.eventListeners = this.eventListeners.filter(l => l !== listener);
  }

  private emitEvent(notification: NotificationHistory): void {
    this.eventListeners.forEach(listener => {
      try {
        listener(notification);
      } catch (error) {
        console.error('Error in notification event listener:', error);
      }
    });
  }

  // Utility methods
  private shouldSendNotification(notification: NotificationData): boolean {
    // Check if notifications are enabled
    if (!this.preferences.push) {
      return false;
    }

    // Check category preferences
    const category = notification.data?.category || 'system';
    if (!this.preferences.categories[category as keyof typeof this.preferences.categories]) {
      return false;
    }

    // Check quiet hours
    if (this.preferences.quiet_hours.enabled) {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      if (this.isInQuietHours(currentTime)) {
        // Allow emergency notifications during quiet hours
        if (category !== this.NOTIFICATION_CATEGORIES.EMERGENCIES) {
          return false;
        }
      }
    }

    return true;
  }

  private isInQuietHours(currentTime: string): boolean {
    const { start, end } = this.preferences.quiet_hours;
    
    if (start <= end) {
      // Same day quiet hours (e.g., 22:00 to 07:00)
      return currentTime >= start || currentTime <= end;
    } else {
      // Overnight quiet hours (e.g., 22:00 to 07:00)
      return currentTime >= start || currentTime <= end;
    }
  }

  private handleNotificationAction(response: Notifications.NotificationResponse): void {
    const { actionIdentifier, notification } = response;
    const data = notification.request.content.data;

    console.log('Notification action:', actionIdentifier, data);

    // Handle different action types
    switch (actionIdentifier) {
      case 'view':
        // Navigate to relevant screen
        this.handleViewAction(data);
        break;
      case 'dismiss':
        // Dismiss notification
        break;
      case 'reply':
        // Handle reply action (if applicable)
        break;
      default:
        // Default action (notification tap)
        this.handleDefaultAction(data);
        break;
    }
  }

  private handleViewAction(data: any): void {
    // Navigate to appropriate screen based on notification data
    const type = data?.type;
    const id = data?.id;

    switch (type) {
      case 'bus_update':
        // Navigate to bus tracking screen
        break;
      case 'payment':
        // Navigate to payment details screen
        break;
      case 'emergency':
        // Navigate to emergency screen
        break;
      default:
        // Navigate to notifications screen
        break;
    }
  }

  private handleDefaultAction(data: any): void {
    // Default action when notification is tapped
    this.handleViewAction(data);
  }

  // Cleanup
  cleanup(): void {
    if (this.notificationListener) {
      this.notificationListener.remove();
    }
    if (this.responseListener) {
      this.responseListener.remove();
    }
  }

  // Get push token
  getPushToken(): string | null {
    return this.expoPushToken;
  }

  // Test methods for development
  async sendTestNotification(): Promise<void> {
    await this.scheduleLocalNotification({
      id: 'test',
      title: 'Test Notification',
      body: 'This is a test notification from Krive App',
      data: { type: 'test', category: 'system' },
      sound: true,
    });
  }
}

export const notificationService = new NotificationService();

