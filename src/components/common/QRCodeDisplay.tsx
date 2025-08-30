import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../constants';

interface QRCodeDisplayProps {
  voucherId: string;
  studentName: string;
  rideBalance: number;
  validUntil: string;
  onRefresh?: () => void;
}

const { width } = Dimensions.get('window');
const QR_SIZE = Math.min(width * 0.6, 250);

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  voucherId,
  studentName,
  rideBalance,
  validUntil,
  onRefresh,
}) => {
  const qrData = JSON.stringify({
    type: 'voucher',
    voucherId,
    studentName,
    timestamp: new Date().toISOString(),
  });

  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh();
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

  return (
    <View style={styles.container}>
      <View style={styles.qrContainer}>
        <View style={styles.qrWrapper}>
          <QRCode
            value={qrData}
            size={QR_SIZE}
            color={COLORS.BLACK}
            backgroundColor={COLORS.WHITE}
            errorCorrectionLevel="H"
          />
        </View>
        
        <View style={styles.infoContainer}>
          <Text style={styles.studentName}>{studentName}</Text>
          <Text style={styles.voucherInfo}>
            Voucher ID: {voucherId.slice(0, 8)}...
          </Text>
          <Text style={styles.balanceInfo}>
            {rideBalance} rides remaining
          </Text>
          <Text style={styles.validityInfo}>
            Valid until {formatDate(validUntil)}
          </Text>
        </View>
      </View>

      <View style={styles.actionsContainer}>
        <TouchableOpacity style={styles.actionButton} onPress={handleRefresh}>
          <Ionicons name="refresh" size={20} color={COLORS.PRIMARY} />
          <Text style={styles.actionText}>Refresh</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => Alert.alert('Help', 'Show this QR code to your driver to validate your voucher.')}
        >
          <Ionicons name="help-circle-outline" size={20} color={COLORS.PRIMARY} />
          <Text style={styles.actionText}>Help</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.instructionsContainer}>
        <Text style={styles.instructionsTitle}>How to use:</Text>
        <Text style={styles.instructionText}>
          1. Show this QR code to your driver
        </Text>
        <Text style={styles.instructionText}>
          2. Driver will scan to validate your voucher
        </Text>
        <Text style={styles.instructionText}>
          3. One ride will be deducted from your balance
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
    padding: SPACING.LG,
  },
  
  qrContainer: {
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
    borderRadius: BORDER_RADIUS.LG,
    padding: SPACING.XL,
    marginBottom: SPACING.LG,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.BLACK,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  
  qrWrapper: {
    padding: SPACING.MD,
    backgroundColor: COLORS.WHITE,
    borderRadius: BORDER_RADIUS.MD,
    marginBottom: SPACING.LG,
  },
  
  infoContainer: {
    alignItems: 'center',
  },
  
  studentName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.SM,
  },
  
  voucherInfo: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.XS,
  },
  
  balanceInfo: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  validityInfo: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.XL,
  },
  
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    borderRadius: BORDER_RADIUS.MD,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.BLACK,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  
  actionText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.PRIMARY,
    marginLeft: SPACING.SM,
  },
  
  instructionsContainer: {
    backgroundColor: COLORS.WHITE,
    borderRadius: BORDER_RADIUS.LG,
    padding: SPACING.LG,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.BLACK,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  
  instructionsTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.MD,
  },
  
  instructionText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.XS,
    lineHeight: 20,
  },
});
