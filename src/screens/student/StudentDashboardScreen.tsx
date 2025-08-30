import React, { useState, useEffect } from 'react';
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
import { useAuthStore, useVoucherStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

interface RecentRide {
  id: string;
  date: string;
  time: string;
  route: string;
  driver: string;
  status: 'completed' | 'in_progress' | 'cancelled';
}

export const StudentDashboardScreen: React.FC = () => {
  const { user } = useAuthStore();
  const { vouchers, fetchVouchers, isLoading } = useVoucherStore();
  const [refreshing, setRefreshing] = useState(false);
  const [recentRides, setRecentRides] = useState<RecentRide[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await fetchVouchers();
      // Mock recent rides data
      setRecentRides([
        {
          id: '1',
          date: '2024-01-15',
          time: '08:30 AM',
          route: 'Home to School',
          driver: 'Driver John',
          status: 'completed',
        },
        {
          id: '2',
          date: '2024-01-14',
          time: '03:30 PM',
          route: 'School to Home',
          driver: 'Driver Sarah',
          status: 'completed',
        },
        {
          id: '3',
          date: '2024-01-13',
          time: '08:15 AM',
          route: 'Home to School',
          driver: 'Driver Mike',
          status: 'completed',
        },
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getActiveVoucher = () => {
    return vouchers.find(v => v.state === 'active' || v.state === 'partially_used');
  };

  const activeVoucher = getActiveVoucher();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return COLORS.SUCCESS;
      case 'in_progress':
        return COLORS.WARNING;
      case 'cancelled':
        return COLORS.ERROR;
      default:
        return COLORS.GRAY_500;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
        return 'In Progress';
      case 'cancelled':
        return 'Cancelled';
      default:
        return 'Unknown';
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading dashboard..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="Dashboard" 
        subtitle={`Welcome back, ${user?.name?.split(' ')[0] || 'Student'}!`}
        rightIcon="notifications"
        onRightPress={() => {/* Navigate to notifications */}}
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons name="card" size={24} color={COLORS.PRIMARY} />
            </View>
            <Text style={styles.statValue}>
              {activeVoucher ? activeVoucher.rideBalance : 0}
            </Text>
            <Text style={styles.statLabel}>Rides Left</Text>
          </Card>

          <Card style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons name="car" size={24} color={COLORS.SUCCESS} />
            </View>
            <Text style={styles.statValue}>{recentRides.length}</Text>
            <Text style={styles.statLabel}>This Week</Text>
          </Card>

          <Card style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons name="calendar" size={24} color={COLORS.WARNING} />
            </View>
            <Text style={styles.statValue}>
              {activeVoucher ? new Date(activeVoucher.validTo).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}
            </Text>
            <Text style={styles.statLabel}>Valid Until</Text>
          </Card>
        </View>

        {/* Active Voucher Status */}
        {activeVoucher ? (
          <Card style={styles.voucherCard}>
            <View style={styles.voucherHeader}>
              <View style={styles.voucherInfo}>
                <Text style={styles.voucherTitle}>Active Voucher</Text>
                <Text style={styles.voucherSubtitle}>
                  {activeVoucher.productName} • {activeVoucher.rideBalance} rides remaining
                </Text>
              </View>
              <View style={styles.voucherStatus}>
                <View style={[styles.statusDot, { backgroundColor: COLORS.SUCCESS }]} />
                <Text style={styles.statusText}>Active</Text>
              </View>
            </View>
            
            <View style={styles.voucherActions}>
              <Button
                title="Show QR Code"
                onPress={() => {/* Navigate to QR code screen */}}
                variant="outline"
                size="small"
                style={styles.actionButton}
              />
              <Button
                title="View Details"
                onPress={() => {/* Navigate to voucher details */}}
                variant="ghost"
                size="small"
                style={styles.actionButton}
              />
            </View>
          </Card>
        ) : (
          <Card style={styles.noVoucherCard}>
            <View style={styles.noVoucherContent}>
              <Ionicons name="card-outline" size={48} color={COLORS.GRAY_400} />
              <Text style={styles.noVoucherTitle}>No Active Voucher</Text>
              <Text style={styles.noVoucherText}>
                You don't have an active voucher. Contact your parent to purchase one.
              </Text>
            </View>
          </Card>
        )}

        {/* Quick Actions */}
        <Card style={styles.actionsCard}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity style={styles.actionItem}>
              <View style={styles.actionIcon}>
                <Ionicons name="qr-code" size={24} color={COLORS.PRIMARY} />
              </View>
              <Text style={styles.actionText}>Show QR Code</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem}>
              <View style={styles.actionIcon}>
                <Ionicons name="card" size={24} color={COLORS.SUCCESS} />
              </View>
              <Text style={styles.actionText}>My Vouchers</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem}>
              <View style={styles.actionIcon}>
                <Ionicons name="car" size={24} color={COLORS.WARNING} />
              </View>
              <Text style={styles.actionText}>Ride History</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem}>
              <View style={styles.actionIcon}>
                <Ionicons name="settings" size={24} color={COLORS.GRAY_500} />
              </View>
              <Text style={styles.actionText}>Settings</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Recent Rides */}
        <Card style={styles.ridesCard}>
          <View style={styles.ridesHeader}>
            <Text style={styles.sectionTitle}>Recent Rides</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          
          {recentRides.length === 0 ? (
            <View style={styles.emptyRides}>
              <Ionicons name="car-outline" size={48} color={COLORS.GRAY_400} />
              <Text style={styles.emptyText}>No recent rides</Text>
            </View>
          ) : (
            <View style={styles.ridesList}>
              {recentRides.map((ride) => (
                <View key={ride.id} style={styles.rideItem}>
                  <View style={styles.rideInfo}>
                    <Text style={styles.rideRoute}>{ride.route}</Text>
                    <Text style={styles.rideDetails}>
                      {formatDate(ride.date)} • {ride.time} • {ride.driver}
                    </Text>
                  </View>
                  <View style={styles.rideStatus}>
                    <View style={[styles.statusDot, { backgroundColor: getStatusColor(ride.status) }]} />
                    <Text style={[styles.statusText, { color: getStatusColor(ride.status) }]}>
                      {getStatusText(ride.status)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </Card>

        {/* Today's Schedule */}
        <Card style={styles.scheduleCard}>
          <Text style={styles.sectionTitle}>Today's Schedule</Text>
          <View style={styles.scheduleItem}>
            <View style={styles.scheduleTime}>
              <Text style={styles.timeText}>08:30 AM</Text>
              <Text style={styles.timeLabel}>Pickup</Text>
            </View>
            <View style={styles.scheduleInfo}>
              <Text style={styles.scheduleTitle}>Home to School</Text>
              <Text style={styles.scheduleSubtitle}>Driver: John Smith</Text>
            </View>
            <View style={styles.scheduleStatus}>
              <View style={[styles.statusDot, { backgroundColor: COLORS.SUCCESS }]} />
            </View>
          </View>
          
          <View style={styles.scheduleItem}>
            <View style={styles.scheduleTime}>
              <Text style={styles.timeText}>03:30 PM</Text>
              <Text style={styles.timeLabel}>Dropoff</Text>
            </View>
            <View style={styles.scheduleInfo}>
              <Text style={styles.scheduleTitle}>School to Home</Text>
              <Text style={styles.scheduleSubtitle}>Driver: Sarah Johnson</Text>
            </View>
            <View style={styles.scheduleStatus}>
              <View style={[styles.statusDot, { backgroundColor: COLORS.WARNING }]} />
            </View>
          </View>
        </Card>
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
    padding: SPACING.LG,
  },
  
  statsContainer: {
    flexDirection: 'row',
    gap: SPACING.MD,
    marginBottom: SPACING.LG,
  },
  
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.LG,
  },
  
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.PRIMARY + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.SM,
  },
  
  statValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  statLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  voucherCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  voucherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.MD,
  },
  
  voucherInfo: {
    flex: 1,
  },
  
  voucherTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  voucherSubtitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  voucherStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.SM,
  },
  
  statusText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.SUCCESS,
  },
  
  voucherActions: {
    flexDirection: 'row',
    gap: SPACING.MD,
  },
  
  actionButton: {
    flex: 1,
  },
  
  noVoucherCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  noVoucherContent: {
    alignItems: 'center',
    padding: SPACING.XL,
  },
  
  noVoucherTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginTop: SPACING.LG,
    marginBottom: SPACING.MD,
  },
  
  noVoucherText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 20,
  },
  
  actionsCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  sectionTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.MD,
  },
  
  actionItem: {
    width: '48%',
    alignItems: 'center',
    padding: SPACING.LG,
    backgroundColor: COLORS.GRAY_50,
    borderRadius: 12,
  },
  
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.WHITE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.MD,
    shadowColor: COLORS.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  
  actionText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'center',
  },
  
  ridesCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  ridesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.LG,
  },
  
  viewAllText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.PRIMARY,
  },
  
  emptyRides: {
    alignItems: 'center',
    padding: SPACING.XL,
  },
  
  emptyText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    marginTop: SPACING.MD,
  },
  
  ridesList: {
    gap: SPACING.MD,
  },
  
  rideItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.MD,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  
  rideInfo: {
    flex: 1,
  },
  
  rideRoute: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  rideDetails: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  rideStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  scheduleCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.MD,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  
  scheduleTime: {
    alignItems: 'center',
    marginRight: SPACING.MD,
    minWidth: 60,
  },
  
  timeText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
  },
  
  timeLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  scheduleInfo: {
    flex: 1,
  },
  
  scheduleTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  scheduleSubtitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  scheduleStatus: {
    marginLeft: SPACING.MD,
  },
});
