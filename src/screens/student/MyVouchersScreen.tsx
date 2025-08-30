import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useVoucherStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

interface VoucherHistory {
  id: string;
  voucherId: string;
  date: string;
  action: 'purchased' | 'used' | 'expired' | 'refunded';
  amount?: number;
  rides?: number;
}

export const MyVouchersScreen: React.FC = () => {
  const { vouchers, fetchVouchers, isLoading } = useVoucherStore();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'expired' | 'used'>('all');
  const [voucherHistory, setVoucherHistory] = useState<VoucherHistory[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await fetchVouchers();
      // Mock voucher history data
      setVoucherHistory([
        {
          id: '1',
          voucherId: 'VOUCHER_001',
          date: '2024-01-15',
          action: 'purchased',
          amount: 500,
          rides: 10,
        },
        {
          id: '2',
          voucherId: 'VOUCHER_001',
          date: '2024-01-16',
          action: 'used',
          rides: 1,
        },
        {
          id: '3',
          voucherId: 'VOUCHER_002',
          date: '2024-01-10',
          action: 'expired',
          rides: 5,
        },
        {
          id: '4',
          voucherId: 'VOUCHER_003',
          date: '2024-01-05',
          action: 'refunded',
          amount: 300,
          rides: 6,
        },
      ]);
    } catch (error) {
      console.error('Error loading voucher data:', error);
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
      case 'used':
        return vouchers.filter(v => v.state === 'used');
      default:
        return vouchers;
    }
  };

  const getVoucherStatusColor = (state: string) => {
    switch (state) {
      case 'active':
        return COLORS.SUCCESS;
      case 'partially_used':
        return COLORS.WARNING;
      case 'expired':
        return COLORS.ERROR;
      case 'used':
        return COLORS.GRAY_500;
      default:
        return COLORS.GRAY_500;
    }
  };

  const getVoucherStatusText = (state: string) => {
    switch (state) {
      case 'active':
        return 'Active';
      case 'partially_used':
        return 'Partially Used';
      case 'expired':
        return 'Expired';
      case 'used':
        return 'Used';
      default:
        return 'Unknown';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    return `ETB ${amount.toLocaleString()}`;
  };

  const handleVoucherPress = (voucher: any) => {
    Alert.alert(
      'Voucher Details',
      `Voucher ID: ${voucher.voucherId}\nType: ${voucher.productName}\nRides: ${voucher.rideBalance}\nValid Until: ${formatDate(voucher.validTo)}`,
      [
        { text: 'Close', style: 'cancel' },
        { text: 'Show QR Code', onPress: () => {/* Navigate to QR code */} },
      ]
    );
  };

  const handleContactParent = () => {
    Alert.alert(
      'Contact Parent',
      'Would you like to contact your parent to purchase a new voucher?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Contact', onPress: () => {/* Open contact options */} },
      ]
    );
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading vouchers..." />;
  }

  const filteredVouchers = getFilteredVouchers();

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="My Vouchers" 
        subtitle="View your transport vouchers"
        rightIcon="add"
        onRightPress={handleContactParent}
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
            <TouchableOpacity
              style={[
                styles.filterTab,
                selectedFilter === 'all' && styles.filterTabActive,
              ]}
              onPress={() => setSelectedFilter('all')}
            >
              <Text style={[
                styles.filterTabText,
                selectedFilter === 'all' && styles.filterTabTextActive,
              ]}>
                All ({vouchers.length})
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.filterTab,
                selectedFilter === 'active' && styles.filterTabActive,
              ]}
              onPress={() => setSelectedFilter('active')}
            >
              <Text style={[
                styles.filterTabText,
                selectedFilter === 'active' && styles.filterTabTextActive,
              ]}>
                Active ({vouchers.filter(v => v.state === 'active' || v.state === 'partially_used').length})
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.filterTab,
                selectedFilter === 'used' && styles.filterTabActive,
              ]}
              onPress={() => setSelectedFilter('used')}
            >
              <Text style={[
                styles.filterTabText,
                selectedFilter === 'used' && styles.filterTabTextActive,
              ]}>
                Used ({vouchers.filter(v => v.state === 'used').length})
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.filterTab,
                selectedFilter === 'expired' && styles.filterTabActive,
              ]}
              onPress={() => setSelectedFilter('expired')}
            >
              <Text style={[
                styles.filterTabText,
                selectedFilter === 'expired' && styles.filterTabTextActive,
              ]}>
                Expired ({vouchers.filter(v => v.state === 'expired').length})
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Vouchers List */}
        {filteredVouchers.length === 0 ? (
          <Card style={styles.emptyCard}>
            <View style={styles.emptyContent}>
              <Ionicons name="card-outline" size={64} color={COLORS.GRAY_400} />
              <Text style={styles.emptyTitle}>
                {selectedFilter === 'all' ? 'No Vouchers' : `No ${selectedFilter} vouchers`}
              </Text>
              <Text style={styles.emptyText}>
                {selectedFilter === 'all' 
                  ? 'You don\'t have any vouchers yet. Contact your parent to purchase one.'
                  : `You don't have any ${selectedFilter} vouchers.`
                }
              </Text>
              {selectedFilter === 'all' && (
                <Button
                  title="Contact Parent"
                  onPress={handleContactParent}
                  style={styles.contactButton}
                />
              )}
            </View>
          </Card>
        ) : (
          <View style={styles.vouchersList}>
            {filteredVouchers.map((voucher) => (
              <TouchableOpacity
                key={voucher.voucherId}
                style={styles.voucherCard}
                onPress={() => handleVoucherPress(voucher)}
              >
                <View style={styles.voucherHeader}>
                  <View style={styles.voucherInfo}>
                    <Text style={styles.voucherTitle}>{voucher.productName}</Text>
                    <Text style={styles.voucherId}>ID: {voucher.voucherId}</Text>
                  </View>
                  <View style={styles.voucherStatus}>
                    <View style={[styles.statusDot, { backgroundColor: getVoucherStatusColor(voucher.state) }]} />
                    <Text style={[styles.statusText, { color: getVoucherStatusColor(voucher.state) }]}>
                      {getVoucherStatusText(voucher.state)}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.voucherDetails}>
                  <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                      <Ionicons name="car" size={16} color={COLORS.TEXT_SECONDARY} />
                      <Text style={styles.detailText}>{voucher.rideBalance} rides</Text>
                    </View>
                    
                    <View style={styles.detailItem}>
                      <Ionicons name="calendar" size={16} color={COLORS.TEXT_SECONDARY} />
                      <Text style={styles.detailText}>Valid until {formatDate(voucher.validTo)}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                      <Ionicons name="time" size={16} color={COLORS.TEXT_SECONDARY} />
                      <Text style={styles.detailText}>Purchased {formatDate(voucher.createdAt)}</Text>
                    </View>
                    
                    {voucher.state === 'active' || voucher.state === 'partially_used' ? (
                      <TouchableOpacity style={styles.qrButton}>
                        <Ionicons name="qr-code" size={16} color={COLORS.PRIMARY} />
                        <Text style={styles.qrButtonText}>Show QR</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Voucher History */}
        {voucherHistory.length > 0 && (
          <Card style={styles.historyCard}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <View style={styles.historyList}>
              {voucherHistory.slice(0, 5).map((item) => (
                <View key={item.id} style={styles.historyItem}>
                  <View style={styles.historyIcon}>
                    <Ionicons 
                      name={
                        item.action === 'purchased' ? 'add-circle' :
                        item.action === 'used' ? 'checkmark-circle' :
                        item.action === 'expired' ? 'close-circle' :
                        'refresh-circle'
                      } 
                      size={20} 
                      color={
                        item.action === 'purchased' ? COLORS.SUCCESS :
                        item.action === 'used' ? COLORS.PRIMARY :
                        item.action === 'expired' ? COLORS.ERROR :
                        COLORS.WARNING
                      } 
                    />
                  </View>
                  <View style={styles.historyInfo}>
                    <Text style={styles.historyTitle}>
                      {item.action.charAt(0).toUpperCase() + item.action.slice(1)} voucher
                    </Text>
                    <Text style={styles.historySubtitle}>
                      {item.voucherId} • {formatDate(item.date)}
                    </Text>
                  </View>
                  <View style={styles.historyDetails}>
                    {item.amount && (
                      <Text style={styles.historyAmount}>{formatCurrency(item.amount)}</Text>
                    )}
                    {item.rides && (
                      <Text style={styles.historyRides}>{item.rides} rides</Text>
                    )}
                  </View>
                </View>
              ))}
            </View>
          </Card>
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
    padding: SPACING.LG,
  },
  
  filterContainer: {
    marginBottom: SPACING.LG,
  },
  
  filterTab: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    marginRight: SPACING.SM,
    borderRadius: 20,
    backgroundColor: COLORS.WHITE,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  
  filterTabActive: {
    backgroundColor: COLORS.PRIMARY,
    borderColor: COLORS.PRIMARY,
  },
  
  filterTabText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_SECONDARY,
  },
  
  filterTabTextActive: {
    color: COLORS.WHITE,
  },
  
  emptyCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  emptyContent: {
    alignItems: 'center',
    padding: SPACING.XL,
  },
  
  emptyTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginTop: SPACING.LG,
    marginBottom: SPACING.MD,
  },
  
  emptyText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.LG,
  },
  
  contactButton: {
    marginTop: SPACING.MD,
  },
  
  vouchersList: {
    gap: SPACING.MD,
    marginBottom: SPACING.LG,
  },
  
  voucherCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: SPACING.LG,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  
  voucherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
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
  
  voucherId: {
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
  
  qrButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    backgroundColor: COLORS.PRIMARY + '20',
    borderRadius: 16,
  },
  
  qrButtonText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.PRIMARY,
    marginLeft: SPACING.XS,
  },
  
  historyCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  sectionTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  historyList: {
    gap: SPACING.MD,
  },
  
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.MD,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  
  historyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.GRAY_100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
  },
  
  historyInfo: {
    flex: 1,
  },
  
  historyTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  historySubtitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  historyDetails: {
    alignItems: 'flex-end',
  },
  
  historyAmount: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.SUCCESS,
    marginBottom: SPACING.XS,
  },
  
  historyRides: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
});
