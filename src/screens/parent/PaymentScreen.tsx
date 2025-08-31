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
import { usePaymentStore, useVoucherStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';
import { Payment } from '../../types';
import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';

export const PaymentScreen: React.FC = () => {
  const navigation = useNavigation();
  const { payments, fetchPayments, isLoading } = usePaymentStore();
  const { vouchers } = useVoucherStore();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'completed' | 'pending' | 'failed'>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await fetchPayments();
    } catch (error) {
      console.error('Error loading payments data:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getFilteredPayments = () => {
    switch (selectedFilter) {
      case 'completed':
        return payments.filter(p => p.status === 'completed');
      case 'pending':
        return payments.filter(p => p.status === 'pending');
      case 'failed':
        return payments.filter(p => p.status === 'failed');
      default:
        return payments;
    }
  };

  const getVoucherInfo = (voucherId: string) => {
    const voucher = vouchers.find(v => v.voucherId === voucherId);
    return voucher;
  };

  const getPaymentMethodIcon = (method: Payment['method']) => {
    switch (method) {
      case 'telebirr':
        return 'phone-portrait';
      case 'm_pesa':
        return 'phone-portrait';
      case 'card':
        return 'card';
      case 'bank_transfer':
        return 'business';
      default:
        return 'card';
    }
  };

  const getPaymentStatusColor = (status: Payment['status']) => {
    switch (status) {
      case 'completed':
        return COLORS.SUCCESS;
      case 'pending':
        return COLORS.WARNING;
      case 'failed':
        return COLORS.ERROR;
      case 'refunded':
        return COLORS.GRAY_500;
      default:
        return COLORS.GRAY_500;
    }
  };

  const getPaymentStatusText = (status: Payment['status']) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'pending':
        return 'Pending';
      case 'failed':
        return 'Failed';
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
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount: number) => {
    return `ETB ${amount.toLocaleString()}`;
  };

  const getTotalAmount = () => {
    return payments.reduce((sum, payment) => sum + payment.amount, 0);
  };

  const getCompletedAmount = () => {
    return payments
      .filter(p => p.status === 'completed')
      .reduce((sum, payment) => sum + payment.amount, 0);
  };

  const filteredPayments = getFilteredPayments();

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading payments..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="Payment History" 
        subtitle={`${payments.length} transactions`}
        rightIcon="add"
        onRightPress={() => {
          Alert.alert('New Payment', 'Navigate to payment screen');
        }}
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Payment Summary */}
        <View style={styles.summaryContainer}>
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Payment Summary</Text>
            <View style={styles.summaryStats}>
              <View style={styles.summaryStat}>
                <Text style={styles.summaryValue}>{formatCurrency(getTotalAmount())}</Text>
                <Text style={styles.summaryLabel}>Total Spent</Text>
              </View>
              <View style={styles.summaryStat}>
                <Text style={styles.summaryValue}>{formatCurrency(getCompletedAmount())}</Text>
                <Text style={styles.summaryLabel}>Completed</Text>
              </View>
              <View style={styles.summaryStat}>
                <Text style={styles.summaryValue}>{payments.length}</Text>
                <Text style={styles.summaryLabel}>Transactions</Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[
              { key: 'all', label: 'All', count: payments.length },
              { key: 'completed', label: 'Completed', count: payments.filter(p => p.status === 'completed').length },
              { key: 'pending', label: 'Pending', count: payments.filter(p => p.status === 'pending').length },
              { key: 'failed', label: 'Failed', count: payments.filter(p => p.status === 'failed').length },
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

        {filteredPayments.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Card style={styles.emptyCard}>
              <Ionicons name="card-outline" size={64} color={COLORS.GRAY_400} />
              <Text style={styles.emptyTitle}>No Payments Found</Text>
              <Text style={styles.emptySubtitle}>
                {selectedFilter === 'all' 
                  ? 'You haven\'t made any payments yet'
                  : `No ${selectedFilter} payments found`
                }
              </Text>
              {selectedFilter === 'all' && (
                <Button
                  title="Make Payment"
                  onPress={() => {
                    Alert.alert('Make Payment', 'Navigate to payment screen');
                  }}
                  style={styles.payButton}
                />
              )}
            </Card>
          </View>
        ) : (
          <View style={styles.content}>
            {filteredPayments.map((payment) => {
              const voucher = getVoucherInfo(payment.voucherId);
              
              return (
                <Card key={payment.paymentId} style={styles.paymentCard}>
                  <View style={styles.paymentHeader}>
                    <View style={styles.paymentInfo}>
                      <View style={styles.paymentMethod}>
                        <Ionicons 
                          name={getPaymentMethodIcon(payment.method) as any}
                          size={20} 
                          color={COLORS.PRIMARY} 
                        />
                        <Text style={styles.paymentMethodText}>
                          {payment.method.toUpperCase()}
                        </Text>
                      </View>
                      <Text style={styles.paymentAmount}>
                        {formatCurrency(payment.amount)}
                      </Text>
                    </View>
                    <View style={styles.paymentStatus}>
                      <View style={[
                        styles.statusDot,
                        { backgroundColor: getPaymentStatusColor(payment.status) }
                      ]} />
                      <Text style={[
                        styles.statusText,
                        { color: getPaymentStatusColor(payment.status) }
                      ]}>
                        {getPaymentStatusText(payment.status)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.paymentDetails}>
                    <View style={styles.detailRow}>
                      <View style={styles.detailItem}>
                        <Ionicons name="card" size={16} color={COLORS.TEXT_SECONDARY} />
                        <Text style={styles.detailLabel}>Voucher:</Text>
                        <Text style={styles.detailValue}>
                          {voucher ? `Voucher ${voucher.voucherId.split('-')[1]}` : 'Unknown'}
                        </Text>
                      </View>
                      <View style={styles.detailItem}>
                        <Ionicons name="time" size={16} color={COLORS.TEXT_SECONDARY} />
                        <Text style={styles.detailLabel}>Date:</Text>
                        <Text style={styles.detailValue}>{formatDate(payment.createdAt)}</Text>
                      </View>
                    </View>
                    
                    <View style={styles.detailRow}>
                      <View style={styles.detailItem}>
                        <Ionicons name="document" size={16} color={COLORS.TEXT_SECONDARY} />
                        <Text style={styles.detailLabel}>Ref:</Text>
                        <Text style={styles.detailValue}>{payment.providerRef}</Text>
                      </View>
                      {payment.metadata?.phone && (
                        <View style={styles.detailItem}>
                          <Ionicons name="call" size={16} color={COLORS.TEXT_SECONDARY} />
                          <Text style={styles.detailLabel}>Phone:</Text>
                          <Text style={styles.detailValue}>{payment.metadata.phone}</Text>
                        </View>
                      )}
                    </View>
                  </View>

                  <View style={styles.paymentActions}>
                    {payment.status === 'pending' && (
                      <>
                        <Button
                          title="Retry Payment"
                          onPress={() => {
                            Alert.alert('Retry Payment', `Retrying payment ${payment.paymentId}`);
                          }}
                          variant="outline"
                          size="small"
                          style={styles.actionButton}
                        />
                        <Button
                          title="Cancel"
                          onPress={() => {
                            Alert.alert('Cancel Payment', `Cancelling payment ${payment.paymentId}`);
                          }}
                          variant="ghost"
                          size="small"
                          style={styles.actionButton}
                        />
                      </>
                    )}
                    
                    {payment.status === 'completed' && (
                      <>
                        <Button
                          title="View Receipt"
                          onPress={() => {
                            Alert.alert('View Receipt', `Viewing receipt for ${payment.paymentId}`);
                          }}
                          variant="outline"
                          size="small"
                          style={styles.actionButton}
                        />
                        <Button
                          title="Download"
                          onPress={() => {
                            Alert.alert('Download Receipt', `Downloading receipt for ${payment.paymentId}`);
                          }}
                          variant="ghost"
                          size="small"
                          style={styles.actionButton}
                        />
                      </>
                    )}
                    
                    {payment.status === 'failed' && (
                      <>
                        <Button
                          title="Try Again"
                          onPress={() => {
                            Alert.alert('Try Again', `Retrying failed payment ${payment.paymentId}`);
                          }}
                          variant="outline"
                          size="small"
                          style={styles.actionButton}
                        />
                        <Button
                          title="Contact Support"
                          onPress={() => {
                            Alert.alert('Contact Support', 'Opening support chat');
                          }}
                          variant="ghost"
                          size="small"
                          style={styles.actionButton}
                        />
                      </>
                    )}
                  </View>
                </Card>
              );
            })}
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
  
  summaryContainer: {
    paddingHorizontal: SPACING.LG,
    paddingTop: SPACING.MD,
  },
  
  summaryCard: {
    padding: SPACING.LG,
  },
  
  summaryTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  
  summaryStat: {
    alignItems: 'center',
  },
  
  summaryValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  summaryLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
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
  
  payButton: {
    minWidth: 120,
  },
  
  content: {
    paddingHorizontal: SPACING.LG,
    paddingTop: SPACING.MD,
  },
  
  paymentCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.LG,
  },
  
  paymentInfo: {
    flex: 1,
  },
  
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.XS,
  },
  
  paymentMethodText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.PRIMARY,
    marginLeft: SPACING.SM,
  },
  
  paymentAmount: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
  },
  
  paymentStatus: {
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
  
  paymentDetails: {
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
  
  paymentActions: {
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  
  actionButton: {
    flex: 1,
  },
});
