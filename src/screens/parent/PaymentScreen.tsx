import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Header } from '../../components/common/Header';
import { PaymentMethodSelector } from '../../components/payment/PaymentMethodSelector';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Card } from '../../components/common/Card';
import { paymentService } from '../../services/paymentService';
import { useVoucherStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';
import { PaymentMethod, PaymentRequest } from '../../types';

interface PaymentScreenProps {
  route: {
    params: {
      productId: string;
      productName: string;
      amount: number;
      childId: string;
    };
  };
  navigation: any;
}

export const PaymentScreen: React.FC<PaymentScreenProps> = ({ route, navigation }) => {
  const { productId, productName, amount, childId } = route.params;
  const { createVoucher } = useVoucherStore();
  
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const loadPaymentMethods = async () => {
    try {
      const methods = await paymentService.getPaymentMethods();
      setPaymentMethods(methods);
    } catch (error) {
      Alert.alert('Error', 'Failed to load payment methods. Please try again.');
    }
  };

  const handlePayment = async () => {
    if (!selectedMethod) {
      Alert.alert('Error', 'Please select a payment method.');
      return;
    }

    setIsProcessing(true);

    try {
      const paymentRequest: PaymentRequest = {
        method: selectedMethod as any,
        amount,
        currency: 'ETB',
        description: `Voucher purchase: ${productName}`,
        metadata: {
          productId,
          childId,
        },
      };

      const result = await paymentService.processPayment(paymentRequest);

      if (result.success) {
        // Create voucher after successful payment
        await createVoucher({
          productId,
          childId,
          paymentTransactionId: result.transactionId,
        });

        setShowSuccessModal(true);
      } else {
        Alert.alert('Payment Failed', result.error || 'Payment processing failed. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Payment processing failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSuccess = () => {
    setShowSuccessModal(false);
    navigation.navigate('ParentDashboard');
  };

  const formatCurrency = (value: number) => {
    return `ETB ${value.toFixed(2)}`;
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading payment methods..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="Payment" 
        subtitle="Complete your purchase"
        showBack
        onBackPress={() => navigation.goBack()}
      />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Order Summary */}
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Order Summary</Text>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Product:</Text>
              <Text style={styles.summaryValue}>{productName}</Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Amount:</Text>
              <Text style={styles.summaryValue}>{formatCurrency(amount)}</Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>{formatCurrency(amount)}</Text>
            </View>
          </Card>

          {/* Payment Methods */}
          <View style={styles.paymentSection}>
            <PaymentMethodSelector
              methods={paymentMethods}
              selectedMethod={selectedMethod}
              onSelectMethod={setSelectedMethod}
              amount={amount}
            />
          </View>

          {/* Payment Button */}
          <View style={styles.buttonContainer}>
            <Button
              title={isProcessing ? "Processing Payment..." : "Pay Now"}
              onPress={handlePayment}
              disabled={!selectedMethod || isProcessing}
              loading={isProcessing}
              fullWidth
              size="large"
            />
          </View>
        </View>
      </ScrollView>

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <Card style={styles.successCard}>
            <View style={styles.successIcon}>
              <Ionicons name="checkmark-circle" size={64} color={COLORS.SUCCESS} />
            </View>
            
            <Text style={styles.successTitle}>Payment Successful!</Text>
            <Text style={styles.successMessage}>
              Your voucher has been purchased successfully. You can now use it for transport.
            </Text>
            
            <Button
              title="Continue"
              onPress={handleSuccess}
              fullWidth
              style={styles.successButton}
            />
          </Card>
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
  
  scrollView: {
    flex: 1,
  },
  
  content: {
    padding: SPACING.LG,
  },
  
  summaryCard: {
    marginBottom: SPACING.XL,
    padding: SPACING.LG,
  },
  
  summaryTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.MD,
  },
  
  summaryLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  summaryValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
  },
  
  divider: {
    height: 1,
    backgroundColor: COLORS.BORDER,
    marginVertical: SPACING.MD,
  },
  
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  totalLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
  },
  
  totalValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.PRIMARY,
  },
  
  paymentSection: {
    marginBottom: SPACING.XL,
  },
  
  buttonContainer: {
    marginTop: SPACING.LG,
  },
  
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.LG,
  },
  
  successCard: {
    padding: SPACING.XL,
    alignItems: 'center',
    maxWidth: 300,
  },
  
  successIcon: {
    marginBottom: SPACING.LG,
  },
  
  successTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    marginBottom: SPACING.MD,
  },
  
  successMessage: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.XL,
  },
  
  successButton: {
    marginTop: 0,
  },
});
