import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  TouchableOpacity,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../constants';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: 'none' | 'small' | 'medium' | 'large';
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  onPress,
  variant = 'default',
  padding = 'medium',
}) => {
  const cardStyle = [
    styles.base,
    styles[variant],
    styles[`padding${padding.charAt(0).toUpperCase() + padding.slice(1)}`],
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity style={cardStyle} onPress={onPress} activeOpacity={0.8}>
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
};

const styles = StyleSheet.create({
  base: {
    backgroundColor: COLORS.CARD,
    borderRadius: BORDER_RADIUS.LG,
  },
  
  default: {
    ...SHADOWS.SM,
  },
  
  elevated: {
    ...SHADOWS.MD,
  },
  
  outlined: {
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  
  paddingNone: {
    padding: 0,
  },
  
  paddingSmall: {
    padding: SPACING.SM,
  },
  
  paddingMedium: {
    padding: SPACING.MD,
  },
  
  paddingLarge: {
    padding: SPACING.LG,
  },
});
