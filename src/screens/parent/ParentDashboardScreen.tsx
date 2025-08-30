import React, { useEffect } from 'react';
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
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuthStore, useChildStore, useVoucherStore, useNotificationStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

export const ParentDashboardScreen: React.FC = () => {
  const { user } = useAuthStore();
  const { children, fetchChildren, isLoading: childrenLoading } = useChildStore();
  const { vouchers, fetchVouchers, isLoading: vouchersLoading } = useVoucherStore();
  const { notifications, unreadCount, fetchNotifications, isLoading: notificationsLoading } = useNotificationStore();

  const isLoading = childrenLoading || vouchersLoading || notificationsLoading;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await Promise.all([
        fetchChildren(),
        fetchVouchers(),
        fetchNotifications(),
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const handleRefresh = () => {
    loadData();
  };

  const getActiveVouchers = () => {
    return vouchers.filter(v => v.state === 'active' || v.state === 'partially_used');
  };

  const getExpiringVouchers = () => {
    const today = new Date();
    const sevenDaysFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    return vouchers.filter(v => 
      (v.state === 'active' || v.state === 'partially_used') &&
      new Date(v.validTo) <= sevenDaysFromNow
    );
  };

  const getRecentNotifications = () => {
    return notifications.slice(0, 3);
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading dashboard..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="Dashboard" 
        subtitle={`Welcome back, ${user?.name}`}
        rightIcon="notifications"
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Quick Stats */}
          <View style={styles.statsContainer}>
            <Card style={styles.statCard}>
              <View style={styles.statContent}>
                <Ionicons name="people" size={24} color={COLORS.PRIMARY} />
                <Text style={styles.statNumber}>{children.length}</Text>
                <Text style={styles.statLabel}>Children</Text>
              </View>
            </Card>

            <Card style={styles.statCard}>
              <View style={styles.statContent}>
                <Ionicons name="card" size={24} color={COLORS.SECONDARY} />
                <Text style={styles.statNumber}>{getActiveVouchers().length}</Text>
                <Text style={styles.statLabel}>Active Vouchers</Text>
              </View>
            </Card>

            <Card style={styles.statCard}>
              <View style={styles.statContent}>
                <Ionicons name="notifications" size={24} color={COLORS.WARNING} />
                <Text style={styles.statNumber}>{unreadCount}</Text>
                <Text style={styles.statLabel}>Unread</Text>
              </View>
            </Card>
          </View>

          {/* Children Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>My Children</Text>
              <TouchableOpacity style={styles.seeAllButton}>
                <Text style={styles.seeAllText}>See All</Text>
                <Ionicons name="chevron-forward" size={16} color={COLORS.PRIMARY} />
              </TouchableOpacity>
            </View>

            {children.length === 0 ? (
              <Card style={styles.emptyCard}>
                <Ionicons name="people-outline" size={48} color={COLORS.GRAY_400} />
                <Text style={styles.emptyText}>No children added yet</Text>
                <Text style={styles.emptySubtext}>Add your children to get started</Text>
              </Card>
            ) : (
              children.slice(0, 2).map((child) => (
                <Card key={child.childId} style={styles.childCard}>
                  <View style={styles.childInfo}>
                    <View style={styles.childAvatar}>
                      <Text style={styles.childInitial}>
                        {child.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.childDetails}>
                      <Text style={styles.childName}>{child.name}</Text>
                      <Text style={styles.childGrade}>{child.grade}</Text>
                    </View>
                  </View>
                  <TouchableOpacity style={styles.childAction}>
                    <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY_500} />
                  </TouchableOpacity>
                </Card>
              ))
            )}
          </View>

          {/* Vouchers Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Active Vouchers</Text>
              <TouchableOpacity style={styles.seeAllButton}>
                <Text style={styles.seeAllText}>See All</Text>
                <Ionicons name="chevron-forward" size={16} color={COLORS.PRIMARY} />
              </TouchableOpacity>
            </View>

            {getActiveVouchers().length === 0 ? (
              <Card style={styles.emptyCard}>
                <Ionicons name="card-outline" size={48} color={COLORS.GRAY_400} />
                <Text style={styles.emptyText}>No active vouchers</Text>
                <Text style={styles.emptySubtext}>Purchase vouchers for your children</Text>
              </Card>
            ) : (
              getActiveVouchers().slice(0, 2).map((voucher) => (
                <Card key={voucher.voucherId} style={styles.voucherCard}>
                  <View style={styles.voucherInfo}>
                    <View style={styles.voucherIcon}>
                      <Ionicons name="card" size={20} color={COLORS.SECONDARY} />
                    </View>
                    <View style={styles.voucherDetails}>
                      <Text style={styles.voucherTitle}>Monthly Pass</Text>
                      <Text style={styles.voucherBalance}>
                        {voucher.rideBalance} rides remaining
                      </Text>
                    </View>
                  </View>
                  <View style={styles.voucherStatus}>
                    <Text style={styles.voucherStatusText}>
                      {voucher.state === 'active' ? 'Active' : 'Partially Used'}
                    </Text>
                  </View>
                </Card>
              ))
            )}
          </View>

          {/* Recent Notifications */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Notifications</Text>
              <TouchableOpacity style={styles.seeAllButton}>
                <Text style={styles.seeAllText}>See All</Text>
                <Ionicons name="chevron-forward" size={16} color={COLORS.PRIMARY} />
              </TouchableOpacity>
            </View>

            {getRecentNotifications().length === 0 ? (
              <Card style={styles.emptyCard}>
                <Ionicons name="notifications-outline" size={48} color={COLORS.GRAY_400} />
                <Text style={styles.emptyText}>No notifications</Text>
                <Text style={styles.emptySubtext}>You're all caught up!</Text>
              </Card>
            ) : (
              getRecentNotifications().map((notification) => (
                <Card key={notification.id} style={styles.notificationCard}>
                  <View style={styles.notificationInfo}>
                    <View style={styles.notificationIcon}>
                      <Ionicons 
                        name={notification.read ? 'notifications-outline' : 'notifications'} 
                        size={20} 
                        color={notification.read ? COLORS.GRAY_500 : COLORS.PRIMARY} 
                      />
                    </View>
                    <View style={styles.notificationDetails}>
                      <Text style={styles.notificationTitle}>{notification.title}</Text>
                      <Text style={styles.notificationMessage} numberOfLines={2}>
                        {notification.message}
                      </Text>
                    </View>
                  </View>
                </Card>
              ))
            )}
          </View>
        </View>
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
  
  content: {
    paddingHorizontal: SPACING.LG,
    paddingTop: SPACING.MD,
  },
  
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.XL,
  },
  
  statCard: {
    flex: 1,
    marginHorizontal: SPACING.XS,
  },
  
  statContent: {
    alignItems: 'center',
    padding: SPACING.MD,
  },
  
  statNumber: {
    fontSize: TYPOGRAPHY.FONT_SIZE['2XL'],
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginTop: SPACING.XS,
  },
  
  statLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginTop: SPACING.XS,
  },
  
  section: {
    marginBottom: SPACING.XL,
  },
  
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.MD,
  },
  
  sectionTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
  },
  
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  seeAllText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.PRIMARY,
    marginRight: SPACING.XS,
  },
  
  emptyCard: {
    alignItems: 'center',
    padding: SPACING.XL,
  },
  
  emptyText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    marginTop: SPACING.MD,
  },
  
  emptySubtext: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginTop: SPACING.XS,
    textAlign: 'center',
  },
  
  childCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.SM,
  },
  
  childInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  childAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.PRIMARY + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
  },
  
  childInitial: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.PRIMARY,
  },
  
  childDetails: {
    flex: 1,
  },
  
  childName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
  },
  
  childGrade: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginTop: SPACING.XS,
  },
  
  childAction: {
    padding: SPACING.SM,
  },
  
  voucherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.SM,
  },
  
  voucherInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  voucherIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.SECONDARY + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
  },
  
  voucherDetails: {
    flex: 1,
  },
  
  voucherTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
  },
  
  voucherBalance: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginTop: SPACING.XS,
  },
  
  voucherStatus: {
    paddingHorizontal: SPACING.SM,
    paddingVertical: SPACING.XS,
    backgroundColor: COLORS.SUCCESS + '20',
    borderRadius: 12,
  },
  
  voucherStatusText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.SUCCESS,
  },
  
  notificationCard: {
    marginBottom: SPACING.SM,
  },
  
  notificationInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.GRAY_100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
    marginTop: SPACING.XS,
  },
  
  notificationDetails: {
    flex: 1,
  },
  
  notificationTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.BASE,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
  },
  
  notificationMessage: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginTop: SPACING.XS,
  },
});
