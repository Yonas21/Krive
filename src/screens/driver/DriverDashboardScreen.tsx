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
import { useAuthStore, useRouteStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

interface TodayRoute {
  id: string;
  routeName: string;
  startTime: string;
  endTime: string;
  students: number;
  status: 'pending' | 'in_progress' | 'completed';
  pickupLocation: string;
  dropoffLocation: string;
}

interface RecentValidation {
  id: string;
  studentName: string;
  voucherId: string;
  time: string;
  route: string;
  status: 'success' | 'failed' | 'expired';
}

export const DriverDashboardScreen: React.FC = () => {
  const { user } = useAuthStore();
  const { routes, fetchRoutes, isLoading } = useRouteStore();
  const [refreshing, setRefreshing] = useState(false);
  const [todayRoutes, setTodayRoutes] = useState<TodayRoute[]>([]);
  const [recentValidations, setRecentValidations] = useState<RecentValidation[]>([]);
  const [todayEarnings, setTodayEarnings] = useState(0);
  const [totalValidations, setTotalValidations] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await fetchRoutes();
      // Mock today's routes data
      setTodayRoutes([
        {
          id: '1',
          routeName: 'Route A - Morning',
          startTime: '07:30 AM',
          endTime: '08:30 AM',
          students: 12,
          status: 'completed',
          pickupLocation: 'Central Station',
          dropoffLocation: 'St. Mary School',
        },
        {
          id: '2',
          routeName: 'Route A - Afternoon',
          startTime: '03:30 PM',
          endTime: '04:30 PM',
          students: 10,
          status: 'in_progress',
          pickupLocation: 'St. Mary School',
          dropoffLocation: 'Central Station',
        },
        {
          id: '3',
          routeName: 'Route B - Evening',
          startTime: '06:00 PM',
          endTime: '07:00 PM',
          students: 8,
          status: 'pending',
          pickupLocation: 'Downtown',
          dropoffLocation: 'Residential Area',
        },
      ]);

      // Mock recent validations
      setRecentValidations([
        {
          id: '1',
          studentName: 'John Doe',
          voucherId: 'VOUCHER_001',
          time: '08:15 AM',
          route: 'Route A - Morning',
          status: 'success',
        },
        {
          id: '2',
          studentName: 'Jane Smith',
          voucherId: 'VOUCHER_002',
          time: '08:20 AM',
          route: 'Route A - Morning',
          status: 'success',
        },
        {
          id: '3',
          studentName: 'Mike Johnson',
          voucherId: 'VOUCHER_003',
          time: '08:25 AM',
          route: 'Route A - Morning',
          status: 'failed',
        },
      ]);

      setTodayEarnings(1250);
      setTotalValidations(45);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'success':
        return COLORS.SUCCESS;
      case 'in_progress':
        return COLORS.WARNING;
      case 'pending':
        return COLORS.PRIMARY;
      case 'failed':
      case 'expired':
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
      case 'pending':
        return 'Pending';
      case 'success':
        return 'Success';
      case 'failed':
        return 'Failed';
      case 'expired':
        return 'Expired';
      default:
        return 'Unknown';
    }
  };

  const formatCurrency = (amount: number) => {
    return `ETB ${amount.toLocaleString()}`;
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading dashboard..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="Dashboard" 
        subtitle={`Welcome back, ${user?.name?.split(' ')[0] || 'Driver'}!`}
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
              <Ionicons name="cash" size={24} color={COLORS.SUCCESS} />
            </View>
            <Text style={styles.statValue}>{formatCurrency(todayEarnings)}</Text>
            <Text style={styles.statLabel}>Today's Earnings</Text>
          </Card>

          <Card style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons name="checkmark-circle" size={24} color={COLORS.PRIMARY} />
            </View>
            <Text style={styles.statValue}>{totalValidations}</Text>
            <Text style={styles.statLabel}>Validations</Text>
          </Card>

          <Card style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons name="car" size={24} color={COLORS.WARNING} />
            </View>
            <Text style={styles.statValue}>{todayRoutes.length}</Text>
            <Text style={styles.statLabel}>Today's Routes</Text>
          </Card>
        </View>

        {/* Quick Actions */}
        <Card style={styles.actionsCard}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity style={styles.actionItem}>
              <View style={styles.actionIcon}>
                <Ionicons name="qr-code" size={24} color={COLORS.PRIMARY} />
              </View>
              <Text style={styles.actionText}>Scan QR Code</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem}>
              <View style={styles.actionIcon}>
                <Ionicons name="map" size={24} color={COLORS.SUCCESS} />
              </View>
              <Text style={styles.actionText}>View Routes</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem}>
              <View style={styles.actionIcon}>
                <Ionicons name="document-text" size={24} color={COLORS.WARNING} />
              </View>
              <Text style={styles.actionText}>Reports</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem}>
              <View style={styles.actionIcon}>
                <Ionicons name="settings" size={24} color={COLORS.GRAY_500} />
              </View>
              <Text style={styles.actionText}>Settings</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Today's Routes */}
        <Card style={styles.routesCard}>
          <View style={styles.routesHeader}>
            <Text style={styles.sectionTitle}>Today's Routes</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          
          {todayRoutes.length === 0 ? (
            <View style={styles.emptyRoutes}>
              <Ionicons name="car-outline" size={48} color={COLORS.GRAY_400} />
              <Text style={styles.emptyText}>No routes scheduled for today</Text>
            </View>
          ) : (
            <View style={styles.routesList}>
              {todayRoutes.map((route) => (
                <TouchableOpacity key={route.id} style={styles.routeItem}>
                  <View style={styles.routeHeader}>
                    <View style={styles.routeInfo}>
                      <Text style={styles.routeName}>{route.routeName}</Text>
                      <Text style={styles.routeTime}>
                        {route.startTime} - {route.endTime}
                      </Text>
                    </View>
                    <View style={styles.routeStatus}>
                      <View style={[styles.statusDot, { backgroundColor: getStatusColor(route.status) }]} />
                      <Text style={[styles.statusText, { color: getStatusColor(route.status) }]}>
                        {getStatusText(route.status)}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.routeDetails}>
                    <View style={styles.detailRow}>
                      <View style={styles.detailItem}>
                        <Ionicons name="people" size={16} color={COLORS.TEXT_SECONDARY} />
                        <Text style={styles.detailText}>{route.students} students</Text>
                      </View>
                      
                      <View style={styles.detailItem}>
                        <Ionicons name="location" size={16} color={COLORS.TEXT_SECONDARY} />
                        <Text style={styles.detailText}>{route.pickupLocation}</Text>
                      </View>
                    </View>
                    
                    <View style={styles.detailRow}>
                      <View style={styles.detailItem}>
                        <Ionicons name="location" size={16} color={COLORS.TEXT_SECONDARY} />
                        <Text style={styles.detailText}>{route.dropoffLocation}</Text>
                      </View>
                      
                      {route.status === 'in_progress' && (
                        <TouchableOpacity style={styles.startButton}>
                          <Ionicons name="play" size={16} color={COLORS.WHITE} />
                          <Text style={styles.startButtonText}>Continue</Text>
                        </TouchableOpacity>
                      )}
                      
                      {route.status === 'pending' && (
                        <TouchableOpacity style={styles.startButton}>
                          <Ionicons name="play" size={16} color={COLORS.WHITE} />
                          <Text style={styles.startButtonText}>Start</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </Card>

        {/* Recent Validations */}
        <Card style={styles.validationsCard}>
          <View style={styles.validationsHeader}>
            <Text style={styles.sectionTitle}>Recent Validations</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          
          {recentValidations.length === 0 ? (
            <View style={styles.emptyValidations}>
              <Ionicons name="checkmark-circle-outline" size={48} color={COLORS.GRAY_400} />
              <Text style={styles.emptyText}>No recent validations</Text>
            </View>
          ) : (
            <View style={styles.validationsList}>
              {recentValidations.map((validation) => (
                <View key={validation.id} style={styles.validationItem}>
                  <View style={styles.validationInfo}>
                    <Text style={styles.studentName}>{validation.studentName}</Text>
                    <Text style={styles.validationDetails}>
                      {validation.voucherId} • {validation.time} • {validation.route}
                    </Text>
                  </View>
                  <View style={styles.validationStatus}>
                    <View style={[styles.statusDot, { backgroundColor: getStatusColor(validation.status) }]} />
                    <Text style={[styles.statusText, { color: getStatusColor(validation.status) }]}>
                      {getStatusText(validation.status)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </Card>

        {/* Performance Summary */}
        <Card style={styles.performanceCard}>
          <Text style={styles.sectionTitle}>Performance Summary</Text>
          <View style={styles.performanceGrid}>
            <View style={styles.performanceItem}>
              <Text style={styles.performanceValue}>98%</Text>
              <Text style={styles.performanceLabel}>Success Rate</Text>
            </View>
            
            <View style={styles.performanceItem}>
              <Text style={styles.performanceValue}>4.8</Text>
              <Text style={styles.performanceLabel}>Rating</Text>
            </View>
            
            <View style={styles.performanceItem}>
              <Text style={styles.performanceValue}>15</Text>
              <Text style={styles.performanceLabel}>Routes Completed</Text>
            </View>
            
            <View style={styles.performanceItem}>
              <Text style={styles.performanceValue}>2</Text>
              <Text style={styles.performanceLabel}>Hours Online</Text>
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
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  statLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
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
  
  routesCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  routesHeader: {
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
  
  emptyRoutes: {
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
  
  routesList: {
    gap: SPACING.MD,
  },
  
  routeItem: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: SPACING.LG,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  
  routeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.MD,
  },
  
  routeInfo: {
    flex: 1,
  },
  
  routeName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  routeTime: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  routeStatus: {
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
  },
  
  routeDetails: {
    gap: SPACING.MD,
  },
  
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  detailText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginLeft: SPACING.SM,
  },
  
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderRadius: 16,
  },
  
  startButtonText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.WHITE,
    marginLeft: SPACING.XS,
  },
  
  validationsCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  validationsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.LG,
  },
  
  emptyValidations: {
    alignItems: 'center',
    padding: SPACING.XL,
  },
  
  validationsList: {
    gap: SPACING.MD,
  },
  
  validationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.MD,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  
  validationInfo: {
    flex: 1,
  },
  
  studentName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  validationDetails: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  validationStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  performanceCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  performanceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.MD,
  },
  
  performanceItem: {
    width: '48%',
    alignItems: 'center',
    padding: SPACING.LG,
    backgroundColor: COLORS.GRAY_50,
    borderRadius: 12,
  },
  
  performanceValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  performanceLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
});
