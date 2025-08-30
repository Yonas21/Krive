import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useVoucherStore, useAuthStore, useChildStore } from '../../store';
import { paymentService, PaymentMethod, PaymentRequest } from '../../services/paymentService';
import { notificationService } from '../../services/notificationService';
import { locationService } from '../../services/locationService';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';
import { Product, Child } from '../../types';

interface SelectedProduct {
  product: Product;
  quantity: number;
}

export const BuyVoucherScreen: React.FC = () => {
  const { user } = useAuthStore();
  const { products, fetchProducts, isLoading: productsLoading } = useVoucherStore();
  const { children, fetchChildren, isLoading: childrenLoading } = useChildStore();
  
  const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>([]);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<any>(null);
  const [isLocationEnabled, setIsLocationEnabled] = useState(false);

  useEffect(() => {
    loadData();
    initializeServices();
  }, []);

  const loadData = async () => {
    try {
      await Promise.all([
        fetchProducts(),
        fetchChildren(),
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const initializeServices = async () => {
    try {
      // Initialize payment service
      await paymentService.initialize();
      const methods = paymentService.getPaymentMethods();
      setPaymentMethods(methods);

      // Initialize notification service
      await notificationService.initialize();

      // Initialize location service
      const locationInitialized = await locationService.initialize();
      if (locationInitialized) {
        setIsLocationEnabled(true);
        const location = await locationService.getCurrentLocation();
        setCurrentLocation(location);
      }
    } catch (error) {
      console.error('Error initializing services:', error);
    }
  };

  const handleProductSelect = (product: Product) => {
    const existingIndex = selectedProducts.findIndex(sp => sp.product.productId === product.productId);
    
    if (existingIndex >= 0) {
      // Update quantity
      const updated = [...selectedProducts];
      updated[existingIndex].quantity += 1;
      setSelectedProducts(updated);
    } else {
      // Add new product
      setSelectedProducts([...selectedProducts, { product, quantity: 1 }]);
    }
  };

  const handleProductRemove = (productId: string) => {
    setSelectedProducts(selectedProducts.filter(sp => sp.product.productId !== productId));
  };

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleProductRemove(productId);
      return;
    }

    const updated = selectedProducts.map(sp => 
      sp.product.productId === productId 
        ? { ...sp, quantity: newQuantity }
        : sp
    );
    setSelectedProducts(updated);
  };

  const calculateSubtotal = (): number => {
    return selectedProducts.reduce((total, sp) => {
      return total + (sp.product.price * sp.quantity);
    }, 0);
  };

  const calculateProcessingFee = (): number => {
    if (!selectedPaymentMethod) return 0;
    return paymentService.calculateProcessingFee(calculateSubtotal(), selectedPaymentMethod.id);
  };

  const calculateTotal = (): number => {
    return calculateSubtotal() + calculateProcessingFee();
  };

  const handlePaymentMethodSelect = (method: PaymentMethod) => {
    setSelectedPaymentMethod(method);
  };

  const validatePurchase = (): string | null => {
    if (selectedProducts.length === 0) {
      return 'Please select at least one voucher';
    }
    if (!selectedChild) {
      return 'Please select a child';
    }
    if (!selectedPaymentMethod) {
      return 'Please select a payment method';
    }
    return null;
  };

  const handlePurchase = async () => {
    const validationError = validatePurchase();
    if (validationError) {
      Alert.alert('Validation Error', validationError);
      return;
    }

    setShowPaymentModal(true);
    setIsProcessing(true);

    try {
      // Create payment request
      const paymentRequest: PaymentRequest = {
        id: `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        amount: calculateTotal(),
        currency: 'ETB',
        description: `Voucher purchase for ${selectedChild?.name}`,
        customerPhone: user?.phone,
        customerEmail: user?.email,
        customerName: user?.name,
        paymentMethod: selectedPaymentMethod!.id,
        childId: selectedChild?.childId,
        metadata: {
          products: selectedProducts.map(sp => ({
            productId: sp.product.productId,
            quantity: sp.quantity,
            price: sp.product.price,
          })),
          location: currentLocation,
          purchaseType: 'voucher',
        },
      };

      // Process payment
      const paymentResult = await paymentService.processPayment(paymentRequest);

      if (paymentResult.success) {
        // Payment successful
        await handleSuccessfulPayment(paymentResult, paymentRequest);
      } else {
        // Payment failed
        Alert.alert(
          'Payment Failed',
          paymentResult.message || 'Payment processing failed. Please try again.',
          [
            {
              text: 'OK',
              onPress: () => {
                setShowPaymentModal(false);
                setIsProcessing(false);
              },
            },
          ]
        );
      }
    } catch (error) {
      console.error('Payment error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSuccessfulPayment = async (paymentResult: any, paymentRequest: PaymentRequest) => {
    try {
      // Send success notification
      await notificationService.scheduleLocalNotification({
        id: 'payment-success',
        title: 'Payment Successful!',
        body: `Your voucher purchase of ${paymentService.formatCurrency(paymentResult.amount || paymentRequest.amount)} has been completed.`,
        data: {
          type: 'payment_success',
          transactionId: paymentResult.transactionId,
          amount: paymentResult.amount || paymentRequest.amount,
          category: 'payments',
        },
        sound: true,
        badge: 1,
      });

      // Send location-based notification if enabled
      if (isLocationEnabled && currentLocation) {
        const address = await locationService.getAddressFromCoordinates(
          currentLocation.latitude,
          currentLocation.longitude
        );
        
        await notificationService.scheduleLocalNotification({
          id: 'location-notification',
          title: 'Purchase Location',
          body: `Voucher purchased from ${address}`,
          data: {
            type: 'location_info',
            latitude: currentLocation.latitude,
            longitude: currentLocation.longitude,
            address,
            category: 'system',
          },
        });
      }

      // Show success modal
      Alert.alert(
        'Payment Successful!',
        `Your voucher purchase has been completed successfully.\n\nTransaction ID: ${paymentResult.transactionId}\nAmount: ${paymentService.formatCurrency(paymentResult.amount || paymentRequest.amount)}`,
        [
          {
            text: 'View Receipt',
            onPress: () => {
              // Navigate to receipt screen
              console.log('Navigate to receipt');
            },
          },
          {
            text: 'Done',
            onPress: () => {
              setShowPaymentModal(false);
              // Reset form
              setSelectedProducts([]);
              setSelectedChild(null);
              setSelectedPaymentMethod(null);
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error handling successful payment:', error);
    }
  };

  const isLoading = productsLoading || childrenLoading;

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading products..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="Buy Vouchers" 
        subtitle="Purchase transport vouchers for your children"
        showBack
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Child Selection */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Select Child</Text>
          <View style={styles.childrenList}>
            {children.map((child) => (
              <TouchableOpacity
                key={child.childId}
                style={[
                  styles.childItem,
                  selectedChild?.childId === child.childId && styles.childItemSelected
                ]}
                onPress={() => setSelectedChild(child)}
              >
                <View style={styles.childInfo}>
                  <Text style={styles.childName}>{child.name}</Text>
                  <Text style={styles.childGrade}>Grade {child.grade}</Text>
                </View>
                {selectedChild?.childId === child.childId && (
                  <Ionicons name="checkmark-circle" size={24} color={COLORS.SUCCESS} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Product Selection */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Select Vouchers</Text>
          <View style={styles.productsList}>
            {products.map((product) => (
              <View key={product.productId} style={styles.productItem}>
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{product.name}</Text>
                  <Text style={styles.productDescription}>{product.description}</Text>
                  <View style={styles.productDetails}>
                    <Text style={styles.productRides}>{product.rideCount} rides</Text>
                    <Text style={styles.productValidity}>Valid {product.validityDays} days</Text>
                  </View>
                  <Text style={styles.productPrice}>
                    {paymentService.formatCurrency(product.price)}
                  </Text>
                </View>
                <View style={styles.productActions}>
                  <TouchableOpacity
                    style={styles.quantityButton}
                    onPress={() => {
                      const selected = selectedProducts.find(sp => sp.product.productId === product.productId);
                      const currentQuantity = selected?.quantity || 0;
                      handleQuantityChange(product.productId, currentQuantity - 1);
                    }}
                  >
                    <Ionicons name="remove" size={20} color={COLORS.PRIMARY} />
                  </TouchableOpacity>
                  
                  <Text style={styles.quantityText}>
                    {selectedProducts.find(sp => sp.product.productId === product.productId)?.quantity || 0}
                  </Text>
                  
                  <TouchableOpacity
                    style={styles.quantityButton}
                    onPress={() => handleProductSelect(product)}
                  >
                    <Ionicons name="add" size={20} color={COLORS.PRIMARY} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </Card>

        {/* Payment Method Selection */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.paymentMethodsList}>
            {paymentMethods.map((method) => (
              <TouchableOpacity
                key={method.id}
                style={[
                  styles.paymentMethodItem,
                  selectedPaymentMethod?.id === method.id && styles.paymentMethodSelected
                ]}
                onPress={() => handlePaymentMethodSelect(method)}
              >
                <View style={styles.paymentMethodInfo}>
                  <Ionicons name={method.icon as any} size={24} color={COLORS.PRIMARY} />
                  <View style={styles.paymentMethodDetails}>
                    <Text style={styles.paymentMethodName}>{method.name}</Text>
                    <Text style={styles.paymentMethodDescription}>{method.description}</Text>
                    {method.processingFee && (
                      <Text style={styles.processingFee}>
                        Fee: {method.processingFee <= 1 
                          ? paymentService.formatCurrency(method.processingFee)
                          : `${method.processingFee}%`
                        }
                      </Text>
                    )}
                  </View>
                </View>
                {selectedPaymentMethod?.id === method.id && (
                  <Ionicons name="checkmark-circle" size={24} color={COLORS.SUCCESS} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Order Summary */}
        {selectedProducts.length > 0 && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Order Summary</Text>
            
            <View style={styles.orderItems}>
              {selectedProducts.map((sp) => (
                <View key={sp.product.productId} style={styles.orderItem}>
                  <Text style={styles.orderItemName}>{sp.product.name} x{sp.quantity}</Text>
                  <Text style={styles.orderItemPrice}>
                    {paymentService.formatCurrency(sp.product.price * sp.quantity)}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.orderTotals}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Subtotal:</Text>
                <Text style={styles.totalValue}>
                  {paymentService.formatCurrency(calculateSubtotal())}
                </Text>
              </View>
              
              {calculateProcessingFee() > 0 && (
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Processing Fee:</Text>
                  <Text style={styles.totalValue}>
                    {paymentService.formatCurrency(calculateProcessingFee())}
                  </Text>
                </View>
              )}
              
              <View style={[styles.totalRow, styles.grandTotal]}>
                <Text style={styles.grandTotalLabel}>Total:</Text>
                <Text style={styles.grandTotalValue}>
                  {paymentService.formatCurrency(calculateTotal())}
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* Purchase Button */}
        <Button
          title={`Purchase for ${paymentService.formatCurrency(calculateTotal())}`}
          onPress={handlePurchase}
          disabled={selectedProducts.length === 0 || !selectedChild || !selectedPaymentMethod}
          style={styles.purchaseButton}
        />
      </ScrollView>

      {/* Payment Processing Modal */}
      <Modal
        visible={showPaymentModal}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <Card style={styles.modalContent}>
            <ActivityIndicator size="large" color={COLORS.PRIMARY} />
            <Text style={styles.modalTitle}>Processing Payment</Text>
            <Text style={styles.modalSubtitle}>
              Please wait while we process your payment...
            </Text>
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
  
  scrollContent: {
    padding: SPACING.LG,
    paddingBottom: SPACING.XL,
  },
  
  section: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  sectionTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  childrenList: {
    gap: SPACING.MD,
  },
  
  childItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.MD,
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  
  childItemSelected: {
    borderColor: COLORS.PRIMARY,
    backgroundColor: COLORS.PRIMARY + '05',
  },
  
  childInfo: {
    flex: 1,
  },
  
  childName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.BASE,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  childGrade: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  productsList: {
    gap: SPACING.MD,
  },
  
  productItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.MD,
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  
  productInfo: {
    flex: 1,
  },
  
  productName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.BASE,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  productDescription: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.XS,
  },
  
  productDetails: {
    flexDirection: 'row',
    gap: SPACING.MD,
    marginBottom: SPACING.XS,
  },
  
  productRides: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.PRIMARY,
    backgroundColor: COLORS.PRIMARY + '20',
    paddingHorizontal: SPACING.SM,
    paddingVertical: SPACING.XS,
    borderRadius: 8,
  },
  
  productValidity: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.SECONDARY,
    backgroundColor: COLORS.SECONDARY + '20',
    paddingHorizontal: SPACING.SM,
    paddingVertical: SPACING.XS,
    borderRadius: 8,
  },
  
  productPrice: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.PRIMARY,
  },
  
  productActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.MD,
  },
  
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.GRAY_100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  quantityText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.BASE,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    minWidth: 20,
    textAlign: 'center',
  },
  
  paymentMethodsList: {
    gap: SPACING.MD,
  },
  
  paymentMethodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.MD,
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  
  paymentMethodSelected: {
    borderColor: COLORS.PRIMARY,
    backgroundColor: COLORS.PRIMARY + '05',
  },
  
  paymentMethodInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  paymentMethodDetails: {
    marginLeft: SPACING.MD,
    flex: 1,
  },
  
  paymentMethodName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.BASE,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  paymentMethodDescription: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.XS,
  },
  
  processingFee: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.WARNING,
  },
  
  orderItems: {
    marginBottom: SPACING.LG,
  },
  
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.SM,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  
  orderItemName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_PRIMARY,
  },
  
  orderItemPrice: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
  },
  
  orderTotals: {
    gap: SPACING.SM,
  },
  
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  totalLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  totalValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
  },
  
  grandTotal: {
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER,
    paddingTop: SPACING.SM,
    marginTop: SPACING.SM,
  },
  
  grandTotalLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
  },
  
  grandTotalValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.PRIMARY,
  },
  
  purchaseButton: {
    marginTop: SPACING.LG,
  },
  
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.LG,
  },
  
  modalContent: {
    alignItems: 'center',
    padding: SPACING.XL,
    minWidth: 250,
  },
  
  modalTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginTop: SPACING.LG,
    marginBottom: SPACING.SM,
  },
  
  modalSubtitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 20,
  },
});
