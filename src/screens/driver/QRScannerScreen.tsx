import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Header } from '../../components/common/Header';
// import { QRScanner } from '../../components/common/QRScanner';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { useVoucherStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

export const QRScannerScreen: React.FC = () => {
  const [showScanner, setShowScanner] = useState(false);
  const [scannedVoucher, setScannedVoucher] = useState<any>(null);
  const [isValidating, setIsValidating] = useState(false);
  
  const { validateVoucher, isLoading } = useVoucherStore();

  const handleScan = async (qrData: string) => {
    try {
      const voucherData = JSON.parse(qrData);
      
      if (voucherData.type !== 'voucher') {
        Alert.alert('Invalid QR Code', 'This QR code is not a valid voucher.');
        return;
      }

      setScannedVoucher(voucherData);
      setShowScanner(false);
      
      // Auto-validate the voucher
      await handleValidateVoucher(voucherData.voucherId);
      
    } catch (error) {
      Alert.alert('Error', 'Unable to read QR code. Please try again.');
    }
  };

  const handleValidateVoucher = async (voucherId: string) => {
    setIsValidating(true);
    
    try {
      const result = await validateVoucher({ voucherId });
      
      if (result.success) {
        Alert.alert(
          'Voucher Validated',
          `Voucher validated successfully. ${result.rideBalance} rides remaining.`,
          [
            {
              text: 'OK',
              onPress: () => {
                setScannedVoucher(null);
                setIsValidating(false);
              }
            }
          ]
        );
      } else {
        Alert.alert('Validation Failed', result.message || 'Unable to validate voucher.');
        setIsValidating(false);
      }
    } catch (error) {
      Alert.alert('Error', 'Network error. Please try again.');
      setIsValidating(false);
    }
  };

  const handleManualEntry = () => {
    Alert.prompt(
      'Manual Voucher Entry',
      'Enter voucher ID:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Validate',
          onPress: (voucherId) => {
            if (voucherId && voucherId.trim()) {
              handleValidateVoucher(voucherId.trim());
            }
          }
        }
      ],
      'plain-text'
    );
  };

  const resetScanner = () => {
    setScannedVoucher(null);
    setIsValidating(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="QR Scanner" 
        subtitle="Scan student vouchers"
        rightIcon="keyboard-outline"
        onRightPress={handleManualEntry}
      />
      
      <View style={styles.content}>
        {!showScanner && !scannedVoucher && (
          <View style={styles.welcomeContainer}>
            <Card style={styles.welcomeCard}>
              <View style={styles.iconContainer}>
                <Ionicons name="qr-code" size={64} color={COLORS.PRIMARY} />
              </View>
              
              <Text style={styles.welcomeTitle}>Scan Student Voucher</Text>
              <Text style={styles.welcomeText}>
                Scan the QR code on a student's phone to validate their transport voucher.
              </Text>
              
              <Button
                title="Start Scanning"
                onPress={() => setShowScanner(true)}
                fullWidth
                style={styles.scanButton}
                icon={<Ionicons name="camera" size={20} color={COLORS.WHITE} />}
              />
              
              <TouchableOpacity 
                style={styles.manualButton}
                onPress={handleManualEntry}
              >
                <Ionicons name="keyboard-outline" size={20} color={COLORS.PRIMARY} />
                <Text style={styles.manualButtonText}>Enter Voucher ID Manually</Text>
              </TouchableOpacity>
            </Card>
          </View>
        )}

        {scannedVoucher && (
          <View style={styles.resultContainer}>
            <Card style={styles.resultCard}>
              <View style={styles.resultHeader}>
                <Ionicons 
                  name={isValidating ? "hourglass" : "checkmark-circle"} 
                  size={48} 
                  color={isValidating ? COLORS.WARNING : COLORS.SUCCESS} 
                />
                <Text style={styles.resultTitle}>
                  {isValidating ? 'Validating...' : 'Voucher Scanned'}
                </Text>
              </View>
              
              <View style={styles.voucherInfo}>
                <Text style={styles.voucherLabel}>Student:</Text>
                <Text style={styles.voucherValue}>{scannedVoucher.studentName}</Text>
                
                <Text style={styles.voucherLabel}>Voucher ID:</Text>
                <Text style={styles.voucherValue}>{scannedVoucher.voucherId}</Text>
              </View>
              
              <View style={styles.actions}>
                <Button
                  title="Scan Another"
                  onPress={() => {
                    resetScanner();
                    setShowScanner(true);
                  }}
                  variant="outline"
                  fullWidth
                  style={styles.actionButton}
                />
                
                <Button
                  title="Done"
                  onPress={resetScanner}
                  fullWidth
                  style={styles.actionButton}
                />
              </View>
            </Card>
          </View>
        )}
      </View>

      <Modal
        visible={showScanner}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <View style={styles.scanner}>
          <Text style={styles.scannerText}>QR Scanner (Temporarily Disabled)</Text>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  
  content: {
    flex: 1,
    padding: SPACING.LG,
  },
  
  welcomeContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  
  welcomeCard: {
    alignItems: 'center',
    padding: SPACING.XL,
  },
  
  iconContainer: {
    marginBottom: SPACING.LG,
  },
  
  welcomeTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    marginBottom: SPACING.MD,
  },
  
  welcomeText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.XL,
  },
  
  scanButton: {
    marginBottom: SPACING.LG,
  },
  
  manualButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  manualButtonText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.PRIMARY,
    marginLeft: SPACING.SM,
  },
  
  resultContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  
  resultCard: {
    padding: SPACING.XL,
  },
  
  resultHeader: {
    alignItems: 'center',
    marginBottom: SPACING.XL,
  },
  
  resultTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginTop: SPACING.MD,
  },
  
  voucherInfo: {
    marginBottom: SPACING.XL,
  },
  
  voucherLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
  },
  
  scanner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND,
  },
  
  scannerText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
  },
  
  voucherValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.BASE,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.MD,
  },
  
  actions: {
    gap: SPACING.MD,
  },
  
  actionButton: {
    marginBottom: 0,
  },
});
