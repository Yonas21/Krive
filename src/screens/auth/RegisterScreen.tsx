import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { Header } from '../../components/common/Header';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuthStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';
import { RootStackParamList, UserRole } from '../../types';

type RegisterScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Auth'>;

export const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<RegisterScreenNavigationProp>();
  const route = useRoute<RouteProp<{ Auth: { Register: { selectedRole?: string } } }, 'Auth'>>();
  const { register, isLoading, error, clearError } = useAuthStore();
  
  // Get selected role from navigation params
  const selectedRole = route.params?.Register?.selectedRole as UserRole || 'parent';
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    role: selectedRole as UserRole,
    password: '',
    confirmPassword: '',
  });
  
  const [formErrors, setFormErrors] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const validateForm = () => {
    const errors = {
      name: '',
      phone: '',
      email: '',
      password: '',
      confirmPassword: '',
    };

    // Name validation
    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    // Phone validation
    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!/^\+?[1-9]\d{1,14}$/.test(formData.phone.replace(/\s/g, ''))) {
      errors.phone = 'Please enter a valid phone number';
    }

    // Email validation (optional)
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setFormErrors(errors);
    return !Object.values(errors).some(error => error);
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      await register({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim() || undefined,
        role: formData.role,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });
      
      Alert.alert(
        'Registration Successful',
        'Your account has been created successfully!',
        [{ text: 'OK' }]
      );
      
      // Navigation will be handled by the auth state change
    } catch (error) {
      Alert.alert('Registration Failed', error instanceof Error ? error.message : 'Please try again');
    }
  };

  const handleLogin = () => {
    navigation.navigate('Auth', { screen: 'Login' });
  };

  const updateFormData = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
    // Clear auth error when user starts typing
    if (error) {
      clearError();
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Creating account..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Header 
          title="Create Account" 
          subtitle={`Join Krive as ${selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}`}
          showBack
          onBackPress={() => navigation.goBack()}
        />
        
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            {/* Role Display */}
            <View style={styles.roleDisplay}>
              <Text style={styles.roleTitle}>Selected Role</Text>
              <View style={styles.roleCard}>
                <Text style={styles.roleText}>
                  {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}
                </Text>
                <Text style={styles.roleDescription}>
                  {selectedRole === 'parent' && 'Manage children & vouchers'}
                  {selectedRole === 'driver' && 'Manage routes & scans'}
                  {selectedRole === 'student' && 'View vouchers & QR codes'}
                  {selectedRole === 'admin' && 'Manage system & reports'}
                </Text>
              </View>
            </View>

            <View style={styles.formContainer}>
              <Input
                label="Full Name"
                placeholder="Enter your full name"
                value={formData.name}
                onChangeText={(text) => updateFormData('name', text)}
                error={formErrors.name}
                leftIcon="person"
                autoCapitalize="words"
                required
              />

              <Input
                label="Phone Number"
                placeholder="Enter your phone number"
                value={formData.phone}
                onChangeText={(text) => updateFormData('phone', text)}
                error={formErrors.phone}
                keyboardType="phone-pad"
                leftIcon="call"
                required
              />

              <Input
                label="Email (Optional)"
                placeholder="Enter your email address"
                value={formData.email}
                onChangeText={(text) => updateFormData('email', text)}
                error={formErrors.email}
                keyboardType="email-address"
                leftIcon="mail"
                autoCapitalize="none"
              />

              <Input
                label="Password"
                placeholder="Create a password"
                value={formData.password}
                onChangeText={(text) => updateFormData('password', text)}
                error={formErrors.password}
                secureTextEntry
                leftIcon="lock-closed"
                required
              />

              <Input
                label="Confirm Password"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChangeText={(text) => updateFormData('confirmPassword', text)}
                error={formErrors.confirmPassword}
                secureTextEntry
                leftIcon="lock-closed"
                required
              />

              {error && (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <Button
                title="Create Account"
                onPress={handleRegister}
                fullWidth
                style={styles.registerButton}
              />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={handleLogin}>
                <Text style={styles.loginText}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  
  keyboardAvoidingView: {
    flex: 1,
  },
  
  scrollView: {
    flex: 1,
  },
  
  scrollContent: {
    flexGrow: 1,
  },
  
  content: {
    flex: 1,
    paddingHorizontal: SPACING.LG,
    paddingTop: SPACING.LG,
  },
  
  roleDisplay: {
    marginBottom: SPACING.LG,
  },
  
  roleTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.SM,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  
  roleCard: {
    backgroundColor: COLORS.PRIMARY + '10',
    borderWidth: 2,
    borderColor: COLORS.PRIMARY,
    borderRadius: 12,
    padding: SPACING.LG,
    alignItems: 'center',
  },
  
  roleText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  roleDescription: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
  },
  
  formContainer: {
    marginBottom: SPACING.XL,
  },
  
  registerButton: {
    marginTop: SPACING.LG,
  },
  
  errorContainer: {
    backgroundColor: COLORS.ERROR + '10',
    padding: SPACING.MD,
    borderRadius: 8,
    marginTop: SPACING.MD,
  },
  
  errorText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.ERROR,
    textAlign: 'center',
  },
  
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 'auto',
    paddingBottom: SPACING.LG,
  },
  
  footerText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  loginText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.PRIMARY,
  },
});
