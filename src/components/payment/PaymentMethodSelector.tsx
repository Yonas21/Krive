import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../constants';
import { PaymentMethod } from '../../types';

interface PaymentMethodSelectorProps {
  methods: PaymentMethod[];
  selectedMethod: string | null;
  onSelectMethod: (methodId: string) => void;
  amount: number;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  methods,
  selectedMethod,
  onSelectMethod,
  amount,
}) => {
  const calculateTotal = (method: PaymentMethod) => {
    const fee = method.processingFee * amount;
    return amount + fee;
  };

  const formatCurrency = (value: number) => {
    return `ETB ${value.toFixed(2)}`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Payment Method</Text>
      
      <ScrollView style={styles.methodsContainer} showsVerticalScrollIndicator={false}>
        {methods.map((method) => {
          const isSelected = selectedMethod === method.id;
          const total = calculateTotal(method);
          const fee = method.processingFee * amount;
          
          return (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.methodCard,
                isSelected && styles.selectedMethodCard,
              ]}
              onPress={() => onSelectMethod(method.id)}
              activeOpacity={0.7}
            >
              <View style={styles.methodHeader}>
                <View style={styles.methodInfo}>
                  <View style={styles.methodIcon}>
                    <Ionicons 
                      name={method.icon as any} 
                      size={24} 
                      color={isSelected ? COLORS.WHITE : COLORS.PRIMARY} 
                    />
                  </View>
                  <View style={styles.methodDetails}>
                    <Text style={[
                      styles.methodName,
                      isSelected && styles.selectedMethodText,
                    ]}>
                      {method.name}
                    </Text>
                    <Text style={[
                      styles.methodDescription,
                      isSelected && styles.selectedMethodTextSecondary,
                    ]}>
                      {method.description}
                    </Text>
                  </View>
                </View>
                
                <View style={[
                  styles.radioButton,
                  isSelected && styles.selectedRadioButton,
                ]}>
                  {isSelected && (
                    <View style={styles.radioButtonInner} />
                  )}
                </View>
              </View>
              
              <View style={styles.pricingInfo}>
                <View style={styles.priceRow}>
                  <Text style={[
                    styles.priceLabel,
                    isSelected && styles.selectedMethodTextSecondary,
                  ]}>
                    Amount:
                  </Text>
                  <Text style={[
                    styles.priceValue,
                    isSelected && styles.selectedMethodText,
                  ]}>
                    {formatCurrency(amount)}
                  </Text>
                </View>
                
                {fee > 0 && (
                  <View style={styles.priceRow}>
                    <Text style={[
                      styles.priceLabel,
                      isSelected && styles.selectedMethodTextSecondary,
                    ]}>
                      Processing Fee:
                    </Text>
                    <Text style={[
                      styles.priceValue,
                      isSelected && styles.selectedMethodText,
                    ]}>
                      {formatCurrency(fee)}
                    </Text>
                  </View>
                )}
                
                <View style={styles.totalRow}>
                  <Text style={[
                    styles.totalLabel,
                    isSelected && styles.selectedMethodText,
                  ]}>
                    Total:
                  </Text>
                  <Text style={[
                    styles.totalValue,
                    isSelected && styles.selectedMethodText,
                  ]}>
                    {formatCurrency(total)}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  
  title: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  methodsContainer: {
    flex: 1,
  },
  
  methodCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: BORDER_RADIUS.LG,
    padding: SPACING.LG,
    marginBottom: SPACING.MD,
    borderWidth: 2,
    borderColor: COLORS.BORDER,
  },
  
  selectedMethodCard: {
    borderColor: COLORS.PRIMARY,
    backgroundColor: COLORS.PRIMARY + '10',
  },
  
  methodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.MD,
  },
  
  methodInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  methodIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.PRIMARY + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
  },
  
  methodDetails: {
    flex: 1,
  },
  
  methodName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  methodDescription: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  selectedMethodText: {
    color: COLORS.PRIMARY,
  },
  
  selectedMethodTextSecondary: {
    color: COLORS.PRIMARY + 'CC',
  },
  
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  selectedRadioButton: {
    borderColor: COLORS.PRIMARY,
    backgroundColor: COLORS.PRIMARY,
  },
  
  radioButtonInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.WHITE,
  },
  
  pricingInfo: {
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER,
    paddingTop: SPACING.MD,
  },
  
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.XS,
  },
  
  priceLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  priceValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
  },
  
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.SM,
    paddingTop: SPACING.SM,
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER,
  },
  
  totalLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.BASE,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
  },
  
  totalValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.PRIMARY,
  },
});
