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
import { useVoucherStore, useChildStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';
import { Voucher } from '../../types';

export const VouchersScreen: React.FC = () => {
  const { vouchers, products, fetchVouchers, fetchProducts, isLoading } = useVoucherStore();
  const { children } = useChildStore();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'expired' | 'pending'>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await Promise.all([
        fetchVouchers(),
        fetchProducts(),
      ]);
    } catch (error) {
      console.error('Error loading vouchers data:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getFilteredVouchers = () => {
    switch (selectedFilter) {
      case 'active':
        return vouchers.filter(v => v.state === 'active' || v.state === 'partially_used');
      case 'expired':
        return vouchers.filter(v => v.state === 'expired');
      case 'pending':
        return vouchers.filter(v => v.state === 'pending_payment');
      default:
        return vouchers;
    }
  };

  const getProductTitle = (productId: string) => {
    const product = products.find(p => p.productId === productId);
    return product?.title || 'Unknown Product';
  };

  const getChildName = (childId: string) => {
    const child = children.find(c => c.childId === childId);
    return child?.name || 'Unknown Child';
  };

  const getVoucherStatusColor = (state: Voucher['state']) => {
    switch (state) {
      case 'active':
      case 'partially_used':
        return COLORS.SUCCESS;
      case 'expired':
        return COLORS.ERROR;
      case 'pending_payment':
        return COLORS.WARNING;
      case 'refunded':
        return COLORS.GRAY_500;
      default:
        return COLORS.GRAY_500;
    }
  };

  const getVoucherStatusText = (state: Voucher['state']) => {
    switch (state) {
      case 'active':
        return 'Active';
      case 'partially_used':
        return 'Partially Used';
      case 'expired':
        return 'Expired';
      case 'pending_payment':
        return 'Pending Payment';
      case 'refunded':
        return 'Refunded';
      default:
        return 'Unknown';
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    return `ETB ${amount.toLocaleString()}`;
  };

  const filteredVouchers = getFilteredVouchers();

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading vouchers..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="My Vouchers" 
        subtitle={`${vouchers.length} vouchers total`}
        rightIcon="add"
        onRightPress={() => {/* Navigate to buy voucher */}}
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[
              { key: 'all', label: 'All', count: vouchers.length },
              { key: 'active', label: 'Active', count: vouchers.filter(v => v.state === 'active' || v.state === 'partially_used').length },
              { key: 'expired', label: 'Expired', count: vouchers.filter(v => v.state === 'expired').length },
              { key: 'pending', label: 'Pending', count: vouchers.filter(v => v.state === 'pending_payment').length },
            ].map((filter) => (
              <TouchableOpacity
                key={filter.key}
                style={[
                  styles.filterTab,
                  selectedFilter === filter.key && styles.filterTabActive
                ]}
                onPress={() => setSelectedFilter(filter.key as any)}
              >
                <Text style={[
                  styles.filterTabText,
                  selectedFilter === filter.key && styles.filterTabTextActive
                ]}>
                  {filter.label}
                </Text>
                <View style={[
                  styles.filterCount,
                  selectedFilter === filter.key && styles.filterCountActive
                ]}>
                  <Text style={[
                    styles.filterCountText,
                    selectedFilter === filter.key && styles.filterCountTextActive
                  ]}>
                    {filter.count}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {filteredVouchers.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Card style={styles.emptyCard}>
              <Ionicons name="card-outline" size={64} color={COLORS.GRAY_400} />
              <Text style={styles.emptyTitle}>No Vouchers Found</Text>
              <Text style={styles.emptySubtitle}>
                {selectedFilter === 'all' 
                  ? 'You haven\'t purchased any vouchers yet'
                  : `No ${selectedFilter} vouchers found`
                }
              </Text>
              {selectedFilter === 'all' && (
                <Button
                  title="Buy Voucher"
                  onPress={() => {/* Navigate to buy voucher */}}
                  style={styles.buyButton}
                />
              )}
            </Card>
          </View>
        ) : (
          <View style={styles.content}>
            {filteredVouchers.map((voucher) => (
              <Card key={voucher.voucherId} style={styles.voucherCard}>
                <View style={styles.voucherHeader}>
                  <View style={styles.voucherInfo}>
                    <Text style={styles.voucherTitle}>
                      {getProductTitle(voucher.productId)}
                    </Text>
                    <Text style={styles.voucherSubtitle}>
                      Assigned to {getChildName(voucher.assigneeChildId)}
                    </Text>
                  </View>
                  <View style={styles.voucherStatus}>
                    <View style={[
                      styles.statusDot,
                      { backgroundColor: getVoucherStatusColor(voucher.state) }
                    ]} />
                    <Text style={[
                      styles.statusText,
                      { color: getVoucherStatusColor(voucher.state) }
                    ]}>
                      {getVoucherStatusText(voucher.state)}
                    </Text>
                  </View>
                </View>

                <View style={styles.voucherDetails}>
                  <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                      <Ionicons name="card" size={16} color={COLORS.TEXT_SECONDARY} />
                      <Text style={styles.detailLabel}>Rides Left:</Text>
                      <Text style={styles.detailValue}>{voucher.rideBalance}</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Ionicons name="calendar" size={16} color={COLORS.TEXT_SECONDARY} />
                      <Text style={styles.detailLabel}>Valid Until:</Text>
                      <Text style={styles.detailValue}>{formatDate(voucher.validTo)}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                      <Ionicons name="time" size={16} color={COLORS.TEXT_SECONDARY} />
                      <Text style={styles.detailLabel}>Created:</Text>
                      <Text style={styles.detailValue}>{formatDate(voucher.createdAt)}</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Ionicons name="location" size={16} color={COLORS.TEXT_SECONDARY} />
                      <Text style={styles.detailLabel}>Route:</Text>
                      <Text style={styles.detailValue}>Route {voucher.routeId.split('-')[1]}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.voucherActions}>
                  {voucher.state === 'active' || voucher.state === 'partially_used' ? (
                    <>
                      <Button
                        title="Transfer"
                        onPress={() => {/* Navigate to transfer voucher */}}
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
                    </>
                  ) : voucher.state === 'pending_payment' ? (
                    <>
                      <Button
                        title="Complete Payment"
                        onPress={() => {/* Navigate to payment */}}
                        variant="outline"
                        size="small"
                        style={styles.actionButton}
                      />
                      <Button
                        title="Cancel"
                        onPress={() => {/* Cancel voucher */}}
                        variant="ghost"
                        size="small"
                        style={styles.actionButton}
                      />
                    </>
                  ) : voucher.state === 'expired' ? (
                    <>
                      <Button
                        title="Buy New"
                        onPress={() => {/* Navigate to buy voucher */}}
                        variant="outline"
                        size="small"
                        style={styles.actionButton}
                      />
                      <Button
                        title="View History"
                        onPress={() => {/* Navigate to voucher history */}}
                        variant="ghost"
                        size="small"
                        style={styles.actionButton}
                      />
                    </>
                  ) : null}
                </View>
              </Card>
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
  
  filterContainer: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
  },
  
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    marginRight: SPACING.SM,
    borderRadius: 20,
    backgroundColor: COLORS.GRAY_100,
  },
  
  filterTabActive: {
    backgroundColor: COLORS.PRIMARY,
  },
  
  filterTabText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_SECONDARY,
    marginRight: SPACING.XS,
  },
  
  filterTabTextActive: {
    color: COLORS.WHITE,
  },
  
  filterCount: {
    backgroundColor: COLORS.GRAY_200,
    borderRadius: 10,
    paddingHorizontal: SPACING.XS,
    paddingVertical: 2,
  },
  
  filterCountActive: {
    backgroundColor: COLORS.WHITE + '40',
  },
  
  filterCountText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_SECONDARY,
  },
  
  filterCountTextActive: {
    color: COLORS.WHITE,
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
    marginBottom: SPACING.XL,
  },
  
  buyButton: {
    minWidth: 120,
  },
  
  content: {
    paddingHorizontal: SPACING.LG,
    paddingTop: SPACING.MD,
  },
  
  voucherCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  voucherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.LG,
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
  },
  
  voucherDetails: {
    marginBottom: SPACING.LG,
  },
  
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.MD,
  },
  
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  detailLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginLeft: SPACING.SM,
    marginRight: SPACING.XS,
  },
  
  detailValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
  },
  
  voucherActions: {
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  
  actionButton: {
    flex: 1,
  },
});
