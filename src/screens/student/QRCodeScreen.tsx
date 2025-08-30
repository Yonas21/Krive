import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Header } from '../../components/common/Header';
import { QRCodeDisplay } from '../../components/common/QRCodeDisplay';
import { Card } from '../../components/common/Card';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuthStore, useVoucherStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

export const QRCodeScreen: React.FC = () => {
  const { user } = useAuthStore();
  const { vouchers, fetchVouchers, isLoading } = useVoucherStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadVouchers();
  }, []);

  const loadVouchers = async () => {
    try {
      await fetchVouchers();
    } catch (error) {
      console.error('Error loading vouchers:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadVouchers();
    setRefreshing(false);
  };

  const getActiveVoucher = () => {
    return vouchers.find(v => v.state === 'active' || v.state === 'partially_used');
  };

  const activeVoucher = getActiveVoucher();

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading vouchers..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="QR Code" 
        subtitle="Show to driver"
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
        {!activeVoucher ? (
          <View style={styles.emptyContainer}>
            <Card style={styles.emptyCard}>
              <Ionicons name="card-outline" size={64} color={COLORS.GRAY_400} />
              <Text style={styles.emptyTitle}>No Active Voucher</Text>
              <Text style={styles.emptyText}>
                You don't have any active vouchers. Please contact your parent to purchase a voucher.
              </Text>
            </Card>
          </View>
        ) : (
          <View style={styles.qrContainer}>
            <QRCodeDisplay
              voucherId={activeVoucher.voucherId}
              studentName={user?.name || 'Student'}
              rideBalance={activeVoucher.rideBalance}
              validUntil={activeVoucher.validTo}
              onRefresh={handleRefresh}
            />
            
            <Card style={styles.infoCard}>
              <Text style={styles.infoTitle}>Voucher Details</Text>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Voucher ID:</Text>
                <Text style={styles.infoValue}>{activeVoucher.voucherId}</Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Type:</Text>
                <Text style={styles.infoValue}>{activeVoucher.productName}</Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Status:</Text>
                <View style={styles.statusContainer}>
                  <View style={[
                    styles.statusDot,
                    { backgroundColor: activeVoucher.state === 'active' ? COLORS.SUCCESS : COLORS.WARNING }
                  ]} />
                  <Text style={styles.statusText}>
                    {activeVoucher.state === 'active' ? 'Active' : 'Partially Used'}
                  </Text>
                </View>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Purchased:</Text>
                <Text style={styles.infoValue}>
                  {new Date(activeVoucher.createdAt).toLocaleDateString()}
                </Text>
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
    flexGrow: 1,
  },
  
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING.LG,
  },
  
  emptyCard: {
    alignItems: 'center',
    padding: SPACING.XL,
  },
  
  emptyTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    marginTop: SPACING.LG,
    marginBottom: SPACING.MD,
  },
  
  emptyText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 20,
  },
  
  qrContainer: {
    padding: SPACING.LG,
  },
  
  infoCard: {
    marginTop: SPACING.LG,
    padding: SPACING.LG,
  },
  
  infoTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.MD,
  },
  
  infoLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_SECONDARY,
  },
  
  infoValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'right',
    flex: 1,
    marginLeft: SPACING.MD,
  },
  
  statusContainer: {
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
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_PRIMARY,
  },
});
