import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useNotificationStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';
import { Notification } from '../../types';

export const NotificationsScreen: React.FC = () => {
  const { 
    notifications, 
    unreadCount, 
    fetchNotifications, 
    markAsRead, 
    markAllAsRead, 
    isLoading 
  } = useNotificationStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await fetchNotifications();
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await markAsRead(notificationId);
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'pickup_validation':
      case 'drop_validation':
        return 'checkmark-circle';
      case 'payment_success':
        return 'card';
      case 'payment_failed':
        return 'close-circle';
      case 'late_bus':
        return 'time';
      case 'route_change':
        return 'map';
      case 'low_balance':
        return 'warning';
      case 'expiry_warning':
        return 'alert-circle';
      case 'refund_processed':
        return 'refresh';
      case 'emergency':
        return 'warning';
      default:
        return 'notifications';
    }
  };

  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'pickup_validation':
      case 'drop_validation':
      case 'payment_success':
        return COLORS.SUCCESS;
      case 'payment_failed':
      case 'emergency':
        return COLORS.ERROR;
      case 'late_bus':
      case 'low_balance':
      case 'expiry_warning':
        return COLORS.WARNING;
      case 'route_change':
      case 'refund_processed':
        return COLORS.PRIMARY;
      default:
        return COLORS.GRAY_500;
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMinutes < 1) {
      return 'Just now';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else if (diffInDays < 7) {
      return `${diffInDays}d ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading notifications..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="Notifications" 
        subtitle={`${unreadCount} unread`}
        rightIcon="checkmark-done"
        onRightPress={handleMarkAllAsRead}
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {notifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Card style={styles.emptyCard}>
              <Ionicons name="notifications-outline" size={64} color={COLORS.GRAY_400} />
              <Text style={styles.emptyTitle}>No Notifications</Text>
              <Text style={styles.emptySubtitle}>
                You're all caught up! New notifications will appear here.
              </Text>
            </Card>
          </View>
        ) : (
          <View style={styles.content}>
            {notifications.map((notification) => (
              <TouchableOpacity
                key={notification.id}
                style={[
                  styles.notificationCard,
                  !notification.read && styles.unreadCard
                ]}
                onPress={() => handleMarkAsRead(notification.id)}
              >
                <View style={styles.notificationHeader}>
                  <View style={styles.notificationIcon}>
                    <Ionicons 
                      name={getNotificationIcon(notification.type) as any}
                      size={24} 
                      color={getNotificationColor(notification.type)} 
                    />
                  </View>
                  <View style={styles.notificationInfo}>
                    <Text style={styles.notificationTitle}>{notification.title}</Text>
                    <Text style={styles.notificationTime}>
                      {formatTimeAgo(notification.createdAt)}
                    </Text>
                  </View>
                  {!notification.read && (
                    <View style={styles.unreadDot} />
                  )}
                </View>
                
                <Text style={styles.notificationMessage}>
                  {notification.message}
                </Text>

                {notification.data && (
                  <View style={styles.notificationData}>
                    {notification.type === 'pickup_validation' && (
                      <View style={styles.dataItem}>
                        <Ionicons name="location" size={16} color={COLORS.TEXT_SECONDARY} />
                        <Text style={styles.dataText}>
                          {notification.data.stopName} • {notification.data.time}
                        </Text>
                      </View>
                    )}
                    
                    {notification.type === 'payment_success' && (
                      <View style={styles.dataItem}>
                        <Ionicons name="card" size={16} color={COLORS.TEXT_SECONDARY} />
                        <Text style={styles.dataText}>
                          Amount: ETB {notification.data.amount?.toLocaleString()}
                        </Text>
                      </View>
                    )}
                    
                    {notification.type === 'late_bus' && (
                      <View style={styles.dataItem}>
                        <Ionicons name="time" size={16} color={COLORS.TEXT_SECONDARY} />
                        <Text style={styles.dataText}>
                          {notification.data.delay} min delay • ETA: {notification.data.estimatedTime}
                        </Text>
                      </View>
                    )}
                    
                    {notification.type === 'low_balance' && (
                      <View style={styles.dataItem}>
                        <Ionicons name="warning" size={16} color={COLORS.TEXT_SECONDARY} />
                        <Text style={styles.dataText}>
                          {notification.data.remainingRides} rides remaining
                        </Text>
                      </View>
                    )}
                    
                    {notification.type === 'expiry_warning' && (
                      <View style={styles.dataItem}>
                        <Ionicons name="calendar" size={16} color={COLORS.TEXT_SECONDARY} />
                        <Text style={styles.dataText}>
                          Expires: {notification.data.expiryDate}
                        </Text>
                      </View>
                    )}
                  </View>
                )}

                <View style={styles.notificationActions}>
                  {notification.type === 'low_balance' && (
                    <Button
                      title="Buy Voucher"
                      onPress={() => {/* Navigate to buy voucher */}}
                      variant="outline"
                      size="small"
                      style={styles.actionButton}
                    />
                  )}
                  
                  {notification.type === 'late_bus' && (
                    <Button
                      title="View Route"
                      onPress={() => {/* Navigate to route details */}}
                      variant="outline"
                      size="small"
                      style={styles.actionButton}
                    />
                  )}
                  
                  {notification.type === 'route_change' && (
                    <Button
                      title="View Changes"
                      onPress={() => {/* Navigate to route changes */}}
                      variant="outline"
                      size="small"
                      style={styles.actionButton}
                    />
                  )}
                  
                  {!notification.read && (
                    <Button
                      title="Mark as Read"
                      onPress={() => handleMarkAsRead(notification.id)}
                      variant="ghost"
                      size="small"
                      style={styles.actionButton}
                    />
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  
  scrollView: {
    flex: 1,
  },
  
  scrollContent: {
    paddingBottom: SPACING.XL,
  },
  
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.LG,
  },
  
  emptyCard: {
    alignItems: 'center',
    padding: SPACING.XL,
  },
  
  emptyTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginTop: SPACING.LG,
    marginBottom: SPACING.MD,
  },
  
  emptySubtitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 20,
  },
  
  content: {
    paddingHorizontal: SPACING.LG,
    paddingTop: SPACING.MD,
  },
  
  notificationCard: {
    marginBottom: SPACING.MD,
    padding: SPACING.LG,
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  
  unreadCard: {
    borderColor: COLORS.PRIMARY,
    backgroundColor: COLORS.PRIMARY + '05',
  },
  
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.MD,
  },
  
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.GRAY_100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
  },
  
  notificationInfo: {
    flex: 1,
  },
  
  notificationTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  notificationTime: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.PRIMARY,
    marginLeft: SPACING.SM,
  },
  
  notificationMessage: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_PRIMARY,
    lineHeight: 20,
    marginBottom: SPACING.MD,
  },
  
  notificationData: {
    marginBottom: SPACING.MD,
  },
  
  dataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.XS,
  },
  
  dataText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginLeft: SPACING.SM,
  },
  
  notificationActions: {
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  
  actionButton: {
    flex: 1,
  },
});
