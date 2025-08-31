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
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

import { Header } from '../../components/common/Header';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuthStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING, ERROR_MESSAGES } from '../../constants';
import { RootStackParamList } from '../../types';

type LoginScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Auth'>;

export const LoginScreen: React.FC = () => {
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const { login, isLoading, error, clearError } = useAuthStore();
  
  const [formData, setFormData] = useState({
    phone: '',
    password: '',
  });
  
  const [formErrors, setFormErrors] = useState({
    phone: '',
    password: '',
  });

  const [showRoleSelector, setShowRoleSelector] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'parent' | 'driver' | 'student' | 'admin'>('parent');
  const [isNewUser, setIsNewUser] = useState(false);

  const validateForm = () => {
    const errors = {
      phone: '',
      password: '',
    };

    // Simplified validation for testing
    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    }

    setFormErrors(errors);
    return !errors.phone && !errors.password;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      console.log('Attempting login with:', formData.phone);
      await login({
        phone: formData.phone.trim(),
        password: formData.password,
      });
      
      console.log('Login successful');
      // Navigation will be handled by the auth state change
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Login Failed', error instanceof Error ? error.message : 'Please try again');
    }
  };

  const handleRoleSelect = (role: 'parent' | 'driver' | 'student' | 'admin') => {
    setSelectedRole(role);
    setShowRoleSelector(false);
    
    if (isNewUser) {
      // For new users, navigate to register with selected role
      navigation.navigate('Auth', { 
        screen: 'Register',
        params: { selectedRole: role }
      });
    } else {
      // For existing users, show role-specific demo login
      const demoPhones = {
        parent: '+251911234567',
        driver: '+251922345678', 
        student: '+251933456789',
        admin: '+251944567890'
      };
      
      setFormData({
        phone: demoPhones[role],
        password: 'demo123'
      });
      
      // Auto-login after a short delay
      setTimeout(() => {
        handleLogin();
      }, 500);
    }
  };

  const handleRegister = () => {
    setIsNewUser(true);
    setShowRoleSelector(true);
  };

  const handleForgotPassword = () => {
    navigation.navigate('Auth', { screen: 'ForgotPassword' });
  };

  const updateFormData = (field: keyof typeof formData, value: string) => {
    console.log(`Updating ${field}:`, value);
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
    return <LoadingSpinner fullScreen text="Signing in..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Header title="Welcome Back" subtitle="Sign in to your account" />
        
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <View style={styles.logoContainer}>
              <Text style={styles.logo}>🚌</Text>
              <Text style={styles.appName}>Krive</Text>
              <Text style={styles.tagline}>Safe School Transport</Text>
            </View>

            <View style={styles.formContainer}>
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
                label="Password"
                placeholder="Enter your password"
                value={formData.password}
                onChangeText={(text) => updateFormData('password', text)}
                error={formErrors.password}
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
                title="Sign In"
                onPress={handleLogin}
                fullWidth
                style={styles.loginButton}
              />

              {/* Demo Login for Testing */}
              <Button
                title="Demo Login"
                onPress={() => {
                  setIsNewUser(false);
                  setShowRoleSelector(true);
                }}
                variant="outline"
                fullWidth
                style={styles.quickLoginButton}
              />

              <TouchableOpacity
                style={styles.forgotPasswordButton}
                onPress={handleForgotPassword}
              >
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={handleRegister}>
                <Text style={styles.registerText}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Role Selector Modal */}
      <Modal
        visible={showRoleSelector}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRoleSelector(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {isNewUser ? 'Select Your Role' : 'Select Role for Demo'}
            </Text>
            <Text style={styles.modalSubtitle}>
              {isNewUser 
                ? 'Choose your role to create a new account'
                : 'Choose a role to login with demo data'
              }
            </Text>
            
            <View style={styles.roleButtons}>
              <TouchableOpacity
                style={[styles.roleButton, selectedRole === 'parent' && styles.roleButtonActive]}
                onPress={() => handleRoleSelect('parent')}
              >
                <Ionicons name="people" size={24} color={selectedRole === 'parent' ? COLORS.WHITE : COLORS.PRIMARY} />
                <Text style={[styles.roleButtonText, selectedRole === 'parent' && styles.roleButtonTextActive]}>
                  Parent
                </Text>
                <Text style={[styles.roleButtonSubtext, selectedRole === 'parent' && styles.roleButtonSubtextActive]}>
                  Manage children & vouchers
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.roleButton, selectedRole === 'driver' && styles.roleButtonActive]}
                onPress={() => handleRoleSelect('driver')}
              >
                <Ionicons name="car" size={24} color={selectedRole === 'driver' ? COLORS.WHITE : COLORS.PRIMARY} />
                <Text style={[styles.roleButtonText, selectedRole === 'driver' && styles.roleButtonTextActive]}>
                  Driver
                </Text>
                <Text style={[styles.roleButtonSubtext, selectedRole === 'driver' && styles.roleButtonSubtextActive]}>
                  Manage routes & scans
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.roleButton, selectedRole === 'student' && styles.roleButtonActive]}
                onPress={() => handleRoleSelect('student')}
              >
                <Ionicons name="school" size={24} color={selectedRole === 'student' ? COLORS.WHITE : COLORS.PRIMARY} />
                <Text style={[styles.roleButtonText, selectedRole === 'student' && styles.roleButtonTextActive]}>
                  Student
                </Text>
                <Text style={[styles.roleButtonSubtext, selectedRole === 'student' && styles.roleButtonSubtextActive]}>
                  View vouchers & QR codes
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.roleButton, selectedRole === 'admin' && styles.roleButtonActive]}
                onPress={() => handleRoleSelect('admin')}
              >
                <Ionicons name="settings" size={24} color={selectedRole === 'admin' ? COLORS.WHITE : COLORS.PRIMARY} />
                <Text style={[styles.roleButtonText, selectedRole === 'admin' && styles.roleButtonTextActive]}>
                  Admin
                </Text>
                <Text style={[styles.roleButtonSubtext, selectedRole === 'admin' && styles.roleButtonSubtextActive]}>
                  Manage system & reports
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowRoleSelector(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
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
    paddingTop: SPACING.XL,
  },
  
  logoContainer: {
    alignItems: 'center',
    marginBottom: SPACING.XL,
  },
  
  logo: {
    fontSize: 64,
    marginBottom: SPACING.SM,
  },
  
  appName: {
    fontSize: TYPOGRAPHY.FONT_SIZE['3XL'],
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  tagline: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  formContainer: {
    marginBottom: SPACING.XL,
  },
  
  loginButton: {
    marginTop: SPACING.LG,
  },
  
  quickLoginButton: {
    marginTop: SPACING.SM,
  },
  
  forgotPasswordButton: {
    alignItems: 'center',
    marginTop: SPACING.MD,
  },
  
  forgotPasswordText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.PRIMARY,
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
  
  registerText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.PRIMARY,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.LG,
  },

  modalContent: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 16,
    padding: SPACING.XL,
    width: '100%',
    maxWidth: 400,
  },

  modalTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    marginBottom: SPACING.SM,
  },

  modalSubtitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    marginBottom: SPACING.XL,
  },

  roleButtons: {
    gap: SPACING.MD,
  },

  roleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.LG,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.BORDER,
    backgroundColor: COLORS.WHITE,
  },

  roleButtonActive: {
    borderColor: COLORS.PRIMARY,
    backgroundColor: COLORS.PRIMARY,
  },

  roleButtonText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginLeft: SPACING.MD,
    flex: 1,
  },

  roleButtonTextActive: {
    color: COLORS.WHITE,
  },

  roleButtonSubtext: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginLeft: SPACING.MD,
  },

  roleButtonSubtextActive: {
    color: COLORS.WHITE + 'CC',
  },

  cancelButton: {
    marginTop: SPACING.LG,
    paddingVertical: SPACING.MD,
    alignItems: 'center',
  },

  cancelButtonText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_SECONDARY,
  },
});
