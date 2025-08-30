import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Share,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';

import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useVoucherStore, useAuthStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';
import { Voucher } from '../../types';

export const QRCodeScreen: React.FC = () => {
  const { user } = useAuthStore();
  const { vouchers, fetchVouchers, isLoading } = useVoucherStore();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await fetchVouchers();
    } catch (error) {
      console.error('Error loading vouchers:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getActiveVouchers = () => {
    return vouchers.filter(v => 
      v.state === 'active' || v.state === 'partially_used'
    );
  };

  const generateQRData = (voucher: Voucher) => {
    // Generate a secure token for QR code
    const token = {
      voucherId: voucher.voucherId,
      childId: voucher.assigneeChildId,
      routeId: voucher.routeId,
      validFrom: voucher.validFrom.toISOString(),
      validTo: voucher.validTo.toISOString(),
      nonce: Date.now().toString(),
      signature: 'sample-signature', // In real app, this would be a cryptographic signature
    };
    
    return JSON.stringify(token);
  };

  const handleShareQR = async () => {
    if (!selectedVoucher) return;

    try {
      await Share.share({
        message: `My Krive QR Code - Voucher ${selectedVoucher.voucherId}`,
        title: 'Krive QR Code',
      });
    } catch (error) {
      console.error('Error sharing QR code:', error);
    }
  };

  const handleVoucherSelect = (voucher: Voucher) => {
    setSelectedVoucher(voucher);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const activeVouchers = getActiveVouchers();

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading vouchers..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="QR Code" 
        subtitle="Show your QR code to the driver"
        rightIcon="share"
        onRightPress={handleShareQR}
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {activeVouchers.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Card style={styles.emptyCard}>
              <Ionicons name="qr-code-outline" size={64} color={COLORS.GRAY_400} />
              <Text style={styles.emptyTitle}>No Active Vouchers</Text>
              <Text style={styles.emptySubtitle}>
                You don't have any active vouchers. Contact your parent to purchase one.
              </Text>
            </Card>
          </View>
        ) : (
          <View style={styles.content}>
            {/* Voucher Selection */}
            {activeVouchers.length > 1 && (
              <View style={styles.selectionContainer}>
                <Text style={styles.selectionTitle}>Select Voucher</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {activeVouchers.map((voucher) => (
                    <TouchableOpacity
                      key={voucher.voucherId}
                      style={[
                        styles.voucherOption,
                        selectedVoucher?.voucherId === voucher.voucherId && styles.voucherOptionActive
                      ]}
                      onPress={() => handleVoucherSelect(voucher)}
                    >
                      <Text style={[
                        styles.voucherOptionText,
                        selectedVoucher?.voucherId === voucher.voucherId && styles.voucherOptionTextActive
                      ]}>
                        {voucher.rideBalance} rides
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* QR Code Display */}
            {selectedVoucher && (
              <Card style={styles.qrCard}>
                <View style={styles.qrHeader}>
                  <Text style={styles.qrTitle}>Scan QR Code</Text>
                  <Text style={styles.qrSubtitle}>
                    Show this to the driver when boarding
                  </Text>
                </View>

                <View style={styles.qrContainer}>
                  <View style={styles.qrWrapper}>
                    <QRCode
                      value={generateQRData(selectedVoucher)}
                      size={200}
                      color={COLORS.BLACK}
                      backgroundColor={COLORS.WHITE}
                    />
                  </View>
                  
                  <View style={styles.qrInfo}>
                    <Text style={styles.qrCodeText}>
                      Voucher {selectedVoucher.voucherId.split('-')[1]}
                    </Text>
                    <Text style={styles.qrBalanceText}>
                      {selectedVoucher.rideBalance} rides remaining
                    </Text>
                  </View>
                </View>

                <View style={styles.qrDetails}>
                  <View style={styles.detailRow}>
                    <View style={styles.detailItem}>
                      <Ionicons name="calendar" size={16} color={COLORS.TEXT_SECONDARY} />
                      <Text style={styles.detailLabel}>Valid Until:</Text>
                      <Text style={styles.detailValue}>
                        {formatDate(selectedVoucher.validTo)}
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Ionicons name="time" size={16} color={COLORS.TEXT_SECONDARY} />
                      <Text style={styles.detailLabel}>Created:</Text>
                      <Text style={styles.detailValue}>
                        {formatDate(selectedVoucher.createdAt)}
                      </Text>
                    </View>
                  </View>
                </View>
              </Card>
            )}

            {/* Instructions */}
            <Card style={styles.instructionsCard}>
              <Text style={styles.instructionsTitle}>How to Use</Text>
              <View style={styles.instructionsList}>
                <View style={styles.instructionItem}>
                  <View style={styles.instructionIcon}>
                    <Ionicons name="qr-code" size={20} color={COLORS.PRIMARY} />
                  </View>
                  <Text style={styles.instructionText}>
                    Show this QR code to the driver when boarding the bus
                  </Text>
                </View>
                
                <View style={styles.instructionItem}>
                  <View style={styles.instructionIcon}>
                    <Ionicons name="checkmark-circle" size={20} color={COLORS.SUCCESS} />
                  </View>
                  <Text style={styles.instructionText}>
                    The driver will scan the code to validate your ride
                  </Text>
                </View>
                
                <View style={styles.instructionItem}>
                  <View style={styles.instructionIcon}>
                    <Ionicons name="notifications" size={20} color={COLORS.WARNING} />
                  </View>
                  <Text style={styles.instructionText}>
                    You'll receive a notification when the ride is confirmed
                  </Text>
                </View>
                
                <View style={styles.instructionItem}>
                  <View style={styles.instructionIcon}>
                    <Ionicons name="warning" size={20} color={COLORS.ERROR} />
                  </View>
                  <Text style={styles.instructionText}>
                    Keep your phone charged and ready for scanning
                  </Text>
                </View>
              </View>
            </Card>

            {/* Quick Actions */}
            <View style={styles.actionsContainer}>
              <Button
                title="Share QR Code"
                onPress={handleShareQR}
                variant="outline"
                icon="share"
                style={styles.actionButton}
              />
              
              <Button
                title="View Voucher Details"
                onPress={() => {/* Navigate to voucher details */}}
                variant="ghost"
                icon="information-circle"
                style={styles.actionButton}
              />
            </View>

            {/* Recent Activity */}
            <Card style={styles.activityCard}>
              <Text style={styles.activityTitle}>Recent Activity</Text>
              <View style={styles.activityList}>
                <View style={styles.activityItem}>
                  <View style={styles.activityIcon}>
                    <Ionicons name="checkmark-circle" size={16} color={COLORS.SUCCESS} />
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityText}>Ride validated at Bole stop</Text>
                    <Text style={styles.activityTime}>Today, 07:15 AM</Text>
                  </View>
                </View>
                
                <View style={styles.activityItem}>
                  <View style={styles.activityIcon}>
                    <Ionicons name="checkmark-circle" size={16} color={COLORS.SUCCESS} />
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityText}>Ride validated at school</Text>
                    <Text style={styles.activityTime}>Yesterday, 08:05 AM</Text>
                  </View>
                </View>
                
                <View style={styles.activityItem}>
                  <View style={styles.activityIcon}>
                    <Ionicons name="checkmark-circle" size={16} color={COLORS.SUCCESS} />
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityText}>Ride validated at Bole stop</Text>
                    <Text style={styles.activityTime}>Yesterday, 07:12 AM</Text>
                  </View>
                </View>
              </View>
            </Card>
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
  
  selectionContainer: {
    marginBottom: SPACING.LG,
  },
  
  selectionTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.SM,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  
  voucherOption: {
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    marginRight: SPACING.SM,
    borderRadius: 20,
    backgroundColor: COLORS.GRAY_100,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  
  voucherOptionActive: {
    backgroundColor: COLORS.PRIMARY + '20',
    borderColor: COLORS.PRIMARY,
  },
  
  voucherOptionText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_SECONDARY,
  },
  
  voucherOptionTextActive: {
    color: COLORS.PRIMARY,
  },
  
  qrCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  qrHeader: {
    alignItems: 'center',
    marginBottom: SPACING.LG,
  },
  
  qrTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  qrSubtitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
  },
  
  qrContainer: {
    alignItems: 'center',
    marginBottom: SPACING.LG,
  },
  
  qrWrapper: {
    padding: SPACING.MD,
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    marginBottom: SPACING.MD,
    shadowColor: COLORS.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  
  qrInfo: {
    alignItems: 'center',
  },
  
  qrCodeText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  qrBalanceText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  qrDetails: {
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER,
    paddingTop: SPACING.LG,
  },
  
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  
  detailItem: {
    alignItems: 'center',
  },
  
  detailLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginTop: SPACING.XS,
  },
  
  detailValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
  },
  
  instructionsCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  instructionsTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  instructionsList: {
    gap: SPACING.MD,
  },
  
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  
  instructionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.GRAY_100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
    marginTop: 2,
  },
  
  instructionText: {
    flex: 1,
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_PRIMARY,
    lineHeight: 20,
  },
  
  actionsContainer: {
    flexDirection: 'row',
    gap: SPACING.MD,
    marginBottom: SPACING.LG,
  },
  
  actionButton: {
    flex: 1,
  },
  
  activityCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  activityTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  activityList: {
    gap: SPACING.MD,
  },
  
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  
  activityIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.SUCCESS + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
    marginTop: 2,
  },
  
  activityInfo: {
    flex: 1,
  },
  
  activityText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  activityTime: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
});
