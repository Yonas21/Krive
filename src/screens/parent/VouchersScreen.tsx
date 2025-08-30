import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '../../components/common/Header';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

export const VouchersScreen: React.FC = () => {
  return (
    <SafeAreaView style={styles.container}>
      <Header title="Vouchers" subtitle="Manage your transport vouchers" />
      <View style={styles.content}>
        <Text style={styles.placeholderText}>Vouchers Screen - Coming Soon</Text>
        <Text style={styles.subText}>Purchase, view, and manage your transport vouchers.</Text>
      </View>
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
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.LG,
  },
  placeholderText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    marginBottom: SPACING.MD,
  },
  subText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 20,
  },
});
