import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';
import { LoadingSpinner } from './LoadingSpinner';

interface QRScannerProps {
  onScan: (data: string) => void;
  onClose: () => void;
  title?: string;
  subtitle?: string;
}

const { width, height } = Dimensions.get('window');
const SCAN_AREA_SIZE = Math.min(width, height) * 0.7;

export const QRScanner: React.FC<QRScannerProps> = ({
  onScan,
  onClose,
  title = 'Scan QR Code',
  subtitle = 'Position the QR code within the frame',
}) => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [isExpoGo, setIsExpoGo] = useState(false);
  const [Camera, setCamera] = useState<any>(null);

  useEffect(() => {
    const initializeScanner = async () => {
      try {
        // Try to import expo-camera first
        const { Camera: CameraModule } = await import('expo-camera');
        setCamera(() => CameraModule);
        
        // Request permissions
        const { status } = await CameraModule.requestCameraPermissionsAsync();
        setHasPermission(status === 'granted');
      } catch (error) {
        console.warn('expo-camera not available, using fallback mode');
        setIsExpoGo(true);
        setHasPermission(false);
      }
    };

    initializeScanner();
  }, []);

  const handleManualInput = () => {
    Alert.prompt(
      'Manual QR Code Entry',
      'Please enter the QR code data manually:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Submit',
          onPress: (text) => {
            if (text) {
              handleQRCodeData(text);
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const handleQRCodeData = (data: string) => {
    if (scanned) return;
    
    setScanned(true);
    
    try {
      // Validate QR code format
      const qrData = JSON.parse(data);
      
      if (qrData.type === 'voucher' && qrData.voucherId) {
        onScan(data);
      } else {
        Alert.alert('Invalid QR Code', 'This QR code is not a valid voucher.');
        setScanned(false);
      }
    } catch (error) {
      Alert.alert('Invalid QR Code', 'Unable to read this QR code. Please try again.');
      setScanned(false);
    }
  };

  const resetScanner = () => {
    setScanned(false);
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <View style={styles.permissionContainer}>
          <LoadingSpinner text="Initializing scanner..." />
        </View>
      </View>
    );
  }

  if (hasPermission === false || isExpoGo) {
    return (
      <View style={styles.container}>
        <View style={styles.permissionContainer}>
          <Ionicons name="camera-outline" size={64} color={COLORS.GRAY_400} />
          <Text style={styles.permissionTitle}>
            {isExpoGo ? 'Development Build Required' : 'Camera Access Required'}
          </Text>
          <Text style={styles.permissionText}>
            {isExpoGo 
              ? 'QR scanning requires a development build. For now, you can manually enter QR codes.'
              : 'Please enable camera access in your device settings to scan QR codes.'
            }
          </Text>
          
          {isExpoGo && (
            <TouchableOpacity style={styles.manualButton} onPress={handleManualInput}>
              <Ionicons name="create-outline" size={20} color={COLORS.WHITE} />
              <Text style={styles.manualButtonText}>Enter QR Code Manually</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity style={styles.permissionButton} onPress={onClose}>
            <Text style={styles.permissionButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!Camera) {
    return (
      <View style={styles.container}>
        <View style={styles.permissionContainer}>
          <LoadingSpinner text="Loading camera..." />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        style={styles.scanner}
        type={Camera.Constants.Type.back}
        onBarCodeScanned={scanned ? undefined : ({ data }: { data: string }) => handleQRCodeData(data)}
      />
      
      {/* Overlay */}
      <View style={styles.overlay}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={24} color={COLORS.WHITE} />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
          <View style={styles.placeholder} />
        </View>

        {/* Scan Area */}
        <View style={styles.scanAreaContainer}>
          <View style={styles.scanArea}>
            {/* Corner indicators */}
            <View style={[styles.corner, styles.cornerTopLeft]} />
            <View style={[styles.corner, styles.cornerTopRight]} />
            <View style={[styles.corner, styles.cornerBottomLeft]} />
            <View style={[styles.corner, styles.cornerBottomRight]} />
          </View>
        </View>

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          {scanned && (
            <TouchableOpacity style={styles.rescanButton} onPress={resetScanner}>
              <Ionicons name="refresh" size={20} color={COLORS.WHITE} />
              <Text style={styles.rescanText}>Scan Again</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BLACK,
  },
  
  scanner: {
    ...StyleSheet.absoluteFillObject,
  },
  
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: SPACING.LG,
    paddingBottom: SPACING.LG,
  },
  
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  headerText: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: SPACING.LG,
  },
  
  title: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.WHITE,
    textAlign: 'center',
  },
  
  subtitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.WHITE + 'CC',
    textAlign: 'center',
    marginTop: SPACING.XS,
  },
  
  placeholder: {
    width: 40,
  },
  
  scanAreaContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  scanArea: {
    width: SCAN_AREA_SIZE,
    height: SCAN_AREA_SIZE,
    position: 'relative',
  },
  
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: COLORS.PRIMARY,
    borderWidth: 3,
  },
  
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderBottomWidth: 0,
    borderRightWidth: 0,
  },
  
  cornerTopRight: {
    top: 0,
    right: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
  },
  
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderTopWidth: 0,
    borderRightWidth: 0,
  },
  
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderTopWidth: 0,
    borderLeftWidth: 0,
  },
  
  bottomActions: {
    paddingHorizontal: SPACING.LG,
    paddingBottom: SPACING.XL,
    alignItems: 'center',
  },
  
  rescanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    borderRadius: 25,
  },
  
  rescanText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.WHITE,
    marginLeft: SPACING.SM,
  },
  
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.XL,
  },
  
  permissionTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.WHITE,
    textAlign: 'center',
    marginTop: SPACING.LG,
    marginBottom: SPACING.MD,
  },
  
  permissionText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.WHITE + 'CC',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.XL,
  },
  
  permissionButton: {
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: SPACING.XL,
    paddingVertical: SPACING.MD,
    borderRadius: 25,
  },
  
  permissionButtonText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.WHITE,
  },
  
  manualButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SECONDARY,
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    borderRadius: 25,
    marginBottom: SPACING.LG,
  },
  
  manualButtonText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.WHITE,
    marginLeft: SPACING.SM,
  },
});

