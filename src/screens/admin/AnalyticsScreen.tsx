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
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

interface AnalyticsData {
  totalUsers: number;
  activeVouchers: number;
  totalRevenue: number;
  ridesCompleted: number;
  activeDrivers: number;
  activeRoutes: number;
  dailyRides: Array<{ date: string; count: number }>;
  revenueByMonth: Array<{ month: string; amount: number }>;
  topRoutes: Array<{ name: string; rides: number }>;
  userGrowth: Array<{ month: string; users: number }>;
}

export const AnalyticsScreen: React.FC = () => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');

  useEffect(() => {
    loadAnalytics();
  }, [selectedPeriod]);

  const loadAnalytics = async () => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockData: AnalyticsData = {
        totalUsers: 1247,
        activeVouchers: 892,
        totalRevenue: 456780,
        ridesCompleted: 3421,
        activeDrivers: 45,
        activeRoutes: 23,
        dailyRides: [
          { date: 'Mon', count: 45 },
          { date: 'Tue', count: 52 },
          { date: 'Wed', count: 48 },
          { date: 'Thu', count: 61 },
          { date: 'Fri', count: 58 },
          { date: 'Sat', count: 35 },
          { date: 'Sun', count: 28 },
        ],
        revenueByMonth: [
          { month: 'Jan', amount: 125000 },
          { month: 'Feb', amount: 138000 },
          { month: 'Mar', amount: 142000 },
          { month: 'Apr', amount: 156000 },
          { month: 'May', amount: 162000 },
          { month: 'Jun', amount: 178000 },
        ],
        topRoutes: [
          { name: 'Addis Ababa - Bole', rides: 245 },
          { name: 'Addis Ababa - Kazanchis', rides: 198 },
          { name: 'Addis Ababa - Meskel Square', rides: 167 },
          { name: 'Addis Ababa - Piassa', rides: 134 },
          { name: 'Addis Ababa - Arat Kilo', rides: 98 },
        ],
        userGrowth: [
          { month: 'Jan', users: 850 },
          { month: 'Feb', users: 920 },
          { month: 'Mar', users: 980 },
          { month: 'Apr', users: 1050 },
          { month: 'May', users: 1120 },
          { month: 'Jun', users: 1247 },
        ],
      };
      
      setAnalyticsData(mockData);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAnalytics();
    setRefreshing(false);
  };

  const formatCurrency = (amount: number) => {
    return `ETB ${amount.toLocaleString()}`;
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  const getGrowthPercentage = (current: number, previous: number) => {
    if (previous === 0) return 100;
    return ((current - previous) / previous * 100).toFixed(1);
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading analytics..." />;
  }

  if (!analyticsData) {
    return (
      <SafeAreaView style={styles.container}>
        <Header title="Analytics" subtitle="System performance metrics" />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={64} color={COLORS.ERROR} />
          <Text style={styles.errorText}>Failed to load analytics data</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="Analytics" 
        subtitle="System performance metrics"
        rightIcon="refresh"
        onRightPress={handleRefresh}
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          <TouchableOpacity
            style={[
              styles.periodButton,
              selectedPeriod === 'week' && styles.periodButtonActive,
            ]}
            onPress={() => setSelectedPeriod('week')}
          >
            <Text style={[
              styles.periodButtonText,
              selectedPeriod === 'week' && styles.periodButtonTextActive,
            ]}>
              Week
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.periodButton,
              selectedPeriod === 'month' && styles.periodButtonActive,
            ]}
            onPress={() => setSelectedPeriod('month')}
          >
            <Text style={[
              styles.periodButtonText,
              selectedPeriod === 'month' && styles.periodButtonTextActive,
            ]}>
              Month
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.periodButton,
              selectedPeriod === 'year' && styles.periodButtonActive,
            ]}
            onPress={() => setSelectedPeriod('year')}
          >
            <Text style={[
              styles.periodButtonText,
              selectedPeriod === 'year' && styles.periodButtonTextActive,
            ]}>
              Year
            </Text>
          </TouchableOpacity>
        </View>

        {/* Key Metrics */}
        <View style={styles.metricsGrid}>
          <Card style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={[styles.metricIcon, { backgroundColor: COLORS.PRIMARY + '20' }]}>
                <Ionicons name="people" size={24} color={COLORS.PRIMARY} />
              </View>
              <Ionicons name="trending-up" size={16} color={COLORS.SUCCESS} />
            </View>
            <Text style={styles.metricValue}>{formatNumber(analyticsData.totalUsers)}</Text>
            <Text style={styles.metricLabel}>Total Users</Text>
            <Text style={styles.metricGrowth}>
              +{getGrowthPercentage(analyticsData.totalUsers, 1120)}% from last month
            </Text>
          </Card>

          <Card style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={[styles.metricIcon, { backgroundColor: COLORS.SUCCESS + '20' }]}>
                <Ionicons name="card" size={24} color={COLORS.SUCCESS} />
              </View>
              <Ionicons name="trending-up" size={16} color={COLORS.SUCCESS} />
            </View>
            <Text style={styles.metricValue}>{formatNumber(analyticsData.activeVouchers)}</Text>
            <Text style={styles.metricLabel}>Active Vouchers</Text>
            <Text style={styles.metricGrowth}>
              +{getGrowthPercentage(analyticsData.activeVouchers, 820)}% from last month
            </Text>
          </Card>

          <Card style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={[styles.metricIcon, { backgroundColor: COLORS.WARNING + '20' }]}>
                <Ionicons name="cash" size={24} color={COLORS.WARNING} />
              </View>
              <Ionicons name="trending-up" size={16} color={COLORS.SUCCESS} />
            </View>
            <Text style={styles.metricValue}>{formatCurrency(analyticsData.totalRevenue)}</Text>
            <Text style={styles.metricLabel}>Total Revenue</Text>
            <Text style={styles.metricGrowth}>
              +{getGrowthPercentage(analyticsData.totalRevenue, 420000)}% from last month
            </Text>
          </Card>

          <Card style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={[styles.metricIcon, { backgroundColor: COLORS.ERROR + '20' }]}>
                <Ionicons name="car" size={24} color={COLORS.ERROR} />
              </View>
              <Ionicons name="trending-up" size={16} color={COLORS.SUCCESS} />
            </View>
            <Text style={styles.metricValue}>{formatNumber(analyticsData.ridesCompleted)}</Text>
            <Text style={styles.metricLabel}>Rides Completed</Text>
            <Text style={styles.metricGrowth}>
              +{getGrowthPercentage(analyticsData.ridesCompleted, 3100)}% from last month
            </Text>
          </Card>
        </View>

        {/* Daily Rides Chart */}
        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>Daily Rides</Text>
          <View style={styles.chartContainer}>
            {analyticsData.dailyRides.map((day, index) => {
              const maxRides = Math.max(...analyticsData.dailyRides.map(d => d.count));
              const height = (day.count / maxRides) * 100;
              
              return (
                <View key={index} style={styles.chartBar}>
                  <View style={[styles.bar, { height: `${height}%` }]} />
                  <Text style={styles.barLabel}>{day.date}</Text>
                  <Text style={styles.barValue}>{day.count}</Text>
                </View>
              );
            })}
          </View>
        </Card>

        {/* Top Routes */}
        <Card style={styles.listCard}>
          <Text style={styles.listTitle}>Top Routes</Text>
          {analyticsData.topRoutes.map((route, index) => (
            <View key={index} style={styles.listItem}>
              <View style={styles.listItemHeader}>
                <View style={styles.rankBadge}>
                  <Text style={styles.rankText}>{index + 1}</Text>
                </View>
                <View style={styles.listItemContent}>
                  <Text style={styles.listItemTitle}>{route.name}</Text>
                  <Text style={styles.listItemSubtitle}>{route.rides} rides</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY_500} />
              </View>
            </View>
          ))}
        </Card>

        {/* Revenue Trend */}
        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>Revenue Trend</Text>
          <View style={styles.revenueContainer}>
            {analyticsData.revenueByMonth.map((month, index) => {
              const maxRevenue = Math.max(...analyticsData.revenueByMonth.map(m => m.amount));
              const height = (month.amount / maxRevenue) * 100;
              
              return (
                <View key={index} style={styles.revenueBar}>
                  <View style={[styles.revenueBarFill, { height: `${height}%` }]} />
                  <Text style={styles.revenueLabel}>{month.month}</Text>
                  <Text style={styles.revenueValue}>{formatCurrency(month.amount)}</Text>
                </View>
              );
            })}
          </View>
        </Card>

        {/* System Status */}
        <Card style={styles.statusCard}>
          <Text style={styles.statusTitle}>System Status</Text>
          <View style={styles.statusGrid}>
            <View style={styles.statusItem}>
              <View style={styles.statusIndicator}>
                <View style={[styles.statusDot, { backgroundColor: COLORS.SUCCESS }]} />
              </View>
              <Text style={styles.statusLabel}>Active Drivers</Text>
              <Text style={styles.statusValue}>{analyticsData.activeDrivers}</Text>
            </View>
            
            <View style={styles.statusItem}>
              <View style={styles.statusIndicator}>
                <View style={[styles.statusDot, { backgroundColor: COLORS.SUCCESS }]} />
              </View>
              <Text style={styles.statusLabel}>Active Routes</Text>
              <Text style={styles.statusValue}>{analyticsData.activeRoutes}</Text>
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
  
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.XL,
  },
  
  errorText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    marginTop: SPACING.LG,
  },
  
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 4,
    marginBottom: SPACING.LG,
  },
  
  periodButton: {
    flex: 1,
    paddingVertical: SPACING.MD,
    alignItems: 'center',
    borderRadius: 8,
  },
  
  periodButtonActive: {
    backgroundColor: COLORS.PRIMARY,
  },
  
  periodButtonText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_SECONDARY,
  },
  
  periodButtonTextActive: {
    color: COLORS.WHITE,
  },
  
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.MD,
    marginBottom: SPACING.LG,
  },
  
  metricCard: {
    width: '48%',
    padding: SPACING.LG,
  },
  
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.MD,
  },
  
  metricIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  metricValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  metricLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.XS,
  },
  
  metricGrowth: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.SUCCESS,
  },
  
  chartCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  chartTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 120,
    gap: SPACING.SM,
  },
  
  chartBar: {
    flex: 1,
    alignItems: 'center',
  },
  
  bar: {
    width: 20,
    backgroundColor: COLORS.PRIMARY,
    borderRadius: 10,
    marginBottom: SPACING.XS,
  },
  
  barLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  barValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
  },
  
  listCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  listTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  listItem: {
    marginBottom: SPACING.MD,
  },
  
  listItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.PRIMARY + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
  },
  
  rankText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.PRIMARY,
  },
  
  listItemContent: {
    flex: 1,
  },
  
  listItemTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  listItemSubtitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  revenueContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 120,
    gap: SPACING.SM,
  },
  
  revenueBar: {
    flex: 1,
    alignItems: 'center',
  },
  
  revenueBarFill: {
    width: 20,
    backgroundColor: COLORS.WARNING,
    borderRadius: 10,
    marginBottom: SPACING.XS,
  },
  
  revenueLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  revenueValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
  },
  
  statusCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  statusTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  statusGrid: {
    flexDirection: 'row',
    gap: SPACING.XL,
  },
  
  statusItem: {
    flex: 1,
    alignItems: 'center',
  },
  
  statusIndicator: {
    marginBottom: SPACING.SM,
  },
  
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  
  statusLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.XS,
  },
  
  statusValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
  },
});
