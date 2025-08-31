import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Camera } from 'expo-camera';

import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuthStore, useRouteStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

const { width, height } = Dimensions.get('window');
const SCAN_AREA_SIZE = Math.min(width, height) * 0.7;

export const QRScannerScreen: React.FC = () => {
  const { user } = useAuthStore();
  const { currentSession } = useRouteStore();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [isScanning, setIsScanning] = useState(true);
  const [scanResult, setScanResult] = useState<any>(null);
  const [showResult, setShowResult] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    if (scanned || !isScanning) return;

    setScanned(true);
    setIsScanning(false);
    
    try {
      const result = JSON.parse(data);
      setScanResult(result);
      setShowResult(true);
    } catch (error) {
      Alert.alert('Invalid QR Code', 'The scanned QR code is not valid.');
      resetScanner();
    }
  };

  const handleValidateVoucher = async () => {
    if (!scanResult) return;

    setIsProcessing(true);
    
    try {
      // TODO: Implement actual validation API call
      // const response = await validationService.validateVoucher(scanResult);
      
      // Mock validation response
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const isValid = Math.random() > 0.1; // 90% success rate for demo
      
      if (isValid) {
        Alert.alert(
          'Validation Successful',
          'Voucher has been validated successfully.',
          [
            {
              text: 'Continue Scanning',
              onPress: () => {
                setShowResult(false);
                resetScanner();
              },
            },
          ]
        );
      } else {
        Alert.alert(
          'Validation Failed',
          'This voucher is invalid or has expired.',
          [
            {
              text: 'Try Again',
              onPress: () => {
                setShowResult(false);
                resetScanner();
              },
            },
          ]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to validate voucher. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectVoucher = () => {
    Alert.alert(
      'Reject Voucher',
      'Are you sure you want to reject this voucher?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () => {
            setShowResult(false);
            resetScanner();
          },
        },
      ]
    );
  };

  const resetScanner = () => {
    setScanned(false);
    setIsScanning(true);
    setScanResult(null);
  };

  const toggleFlashlight = () => {
    // TODO: Implement flashlight toggle
    Alert.alert('Flashlight', 'Flashlight feature coming soon!');
  };

  if (hasPermission === null) {
    return <LoadingSpinner fullScreen text="Requesting camera permission..." />;
  }

  if (hasPermission === false) {
    return (
      <SafeAreaView style={styles.container}>
        <Header 
          title="QR Scanner" 
          subtitle="Camera permission required"
          showBack
        />
        <View style={styles.permissionContainer}>
          <Card style={styles.permissionCard}>
            <Ionicons name="camera-outline" size={64} color={COLORS.GRAY_400} />
            <Text style={styles.permissionTitle}>Camera Permission Required</Text>
            <Text style={styles.permissionText}>
              This app needs camera access to scan QR codes. Please enable camera permissions in your device settings.
            </Text>
            <Button
              title="Grant Permission"
              onPress={() => {
                // TODO: Navigate to settings or request permission again
                Alert.alert('Permission', 'Please enable camera permissions in your device settings.');
              }}
              style={styles.permissionButton}
            />
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="QR Scanner" 
        subtitle={currentSession ? `Route: ${currentSession.routeId}` : 'Scan student vouchers'}
        rightIcon="flashlight"
        onRightPress={toggleFlashlight}
      />
      
      <View style={styles.scannerContainer}>
        {isScanning && !scanned && (
          <Camera
            onBarCodeScanned={handleBarCodeScanned}
            style={styles.scanner}
            type={Camera.Constants.Type.back}
          />
        )}

        {/* Scan Overlay */}
        <View style={styles.overlay}>
          <View style={styles.scanArea}>
            <View style={styles.cornerTL} />
            <View style={styles.cornerTR} />
            <View style={styles.cornerBL} />
            <View style={styles.cornerBR} />
          </View>
          
          <Text style={styles.scanText}>
            Position the QR code within the frame
          </Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={resetScanner}
            disabled={!scanned}
          >
            <Ionicons 
              name="refresh" 
              size={24} 
              color={scanned ? COLORS.PRIMARY : COLORS.GRAY_400} 
            />
            <Text style={[
              styles.controlText,
              { color: scanned ? COLORS.PRIMARY : COLORS.GRAY_400 }
            ]}>
              Reset
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={toggleFlashlight}
          >
            <Ionicons name="flashlight" size={24} color={COLORS.PRIMARY} />
            <Text style={styles.controlText}>Flash</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Scan Result Modal */}
      <Modal
        visible={showResult}
        transparent
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <Card style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <Ionicons name="qr-code" size={32} color={COLORS.PRIMARY} />
              <Text style={styles.resultTitle}>Voucher Scanned</Text>
            </View>

            {scanResult && (
              <View style={styles.resultDetails}>
                <View style={styles.resultRow}>
                  <Text style={styles.resultLabel}>Voucher ID:</Text>
                  <Text style={styles.resultValue}>
                    {scanResult.voucherId?.split('-')[1] || 'Unknown'}
                  </Text>
                </View>
                
                <View style={styles.resultRow}>
                  <Text style={styles.resultLabel}>Child ID:</Text>
                  <Text style={styles.resultValue}>
                    {scanResult.childId?.split('-')[1] || 'Unknown'}
                  </Text>
                </View>
                
                <View style={styles.resultRow}>
                  <Text style={styles.resultLabel}>Route:</Text>
                  <Text style={styles.resultValue}>
                    {scanResult.routeId?.split('-')[1] || 'Unknown'}
                  </Text>
                </View>
                
                <View style={styles.resultRow}>
                  <Text style={styles.resultLabel}>Valid From:</Text>
                  <Text style={styles.resultValue}>
                    {new Date(scanResult.validFrom).toLocaleDateString()}
                  </Text>
                </View>
                
                <View style={styles.resultRow}>
                  <Text style={styles.resultLabel}>Valid To:</Text>
                  <Text style={styles.resultValue}>
                    {new Date(scanResult.validTo).toLocaleDateString()}
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.resultActions}>
              <Button
                title="Validate"
                onPress={handleValidateVoucher}
                loading={isProcessing}
                disabled={isProcessing}
                style={styles.validateButton}
              />
              
              <Button
                title="Reject"
                onPress={handleRejectVoucher}
                variant="outline"
                disabled={isProcessing}
                style={styles.rejectButton}
              />
            </View>
          </Card>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BLACK,
  },
  
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.LG,
  },
  
  permissionCard: {
    alignItems: 'center',
    padding: SPACING.XL,
  },
  
  permissionTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginTop: SPACING.LG,
    marginBottom: SPACING.MD,
    textAlign: 'center',
  },
  
  permissionText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.XL,
  },
  
  permissionButton: {
    minWidth: 150,
  },
  
  scannerContainer: {
    flex: 1,
    position: 'relative',
  },
  
  scanner: {
    ...StyleSheet.absoluteFillObject,
  },
  
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  scanArea: {
    width: SCAN_AREA_SIZE,
    height: SCAN_AREA_SIZE,
    position: 'relative',
  },
  
  cornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 30,
    height: 30,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: COLORS.PRIMARY,
  },
  
  cornerTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 30,
    height: 30,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: COLORS.PRIMARY,
  },
  
  cornerBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 30,
    height: 30,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: COLORS.PRIMARY,
  },
  
  cornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: COLORS.PRIMARY,
  },
  
  scanText: {
    position: 'absolute',
    bottom: -60,
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.WHITE,
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderRadius: 20,
  },
  
  controls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: SPACING.LG,
  },
  
  controlButton: {
    alignItems: 'center',
    padding: SPACING.MD,
  },
  
  controlText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.PRIMARY,
    marginTop: SPACING.XS,
  },
  
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.LG,
  },
  
  resultCard: {
    width: '100%',
    maxWidth: 400,
    padding: SPACING.LG,
  },
  
  resultHeader: {
    alignItems: 'center',
    marginBottom: SPACING.LG,
  },
  
  resultTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginTop: SPACING.MD,
  },
  
  resultDetails: {
    marginBottom: SPACING.LG,
  },
  
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.SM,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  
  resultLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_SECONDARY,
  },
  
  resultValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
  },
  
  resultActions: {
    flexDirection: 'row',
    gap: SPACING.MD,
  },
  
  validateButton: {
    flex: 1,
  },
  
  rejectButton: {
    flex: 1,
  },
});
