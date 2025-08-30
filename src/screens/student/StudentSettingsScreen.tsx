import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { useAuthStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

interface NotificationSettings {
  rideUpdates: boolean;
  voucherExpiry: boolean;
  systemNotifications: boolean;
  marketingNotifications: boolean;
}

export const StudentSettingsScreen: React.FC = () => {
  const { user, logout } = useAuthStore();
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    rideUpdates: true,
    voucherExpiry: true,
    systemNotifications: true,
    marketingNotifications: false,
  });

  const handleNotificationToggle = (key: keyof NotificationSettings) => {
    setNotificationSettings(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => logout(),
        },
      ]
    );
  };

  const handleContactSupport = () => {
    Alert.alert(
      'Contact Support',
      'How would you like to contact support?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Email', onPress: () => {/* Open email */} },
        { text: 'Call', onPress: () => {/* Open phone */} },
        { text: 'Chat', onPress: () => {/* Open chat */} },
      ]
    );
  };

  const handlePrivacyPolicy = () => {
    Alert.alert('Privacy Policy', 'Privacy policy content would be displayed here.');
  };

  const handleTermsOfService = () => {
    Alert.alert('Terms of Service', 'Terms of service content would be displayed here.');
  };

  const handleAboutApp = () => {
    Alert.alert(
      'About Krive',
      'Krive Student Transport App\nVersion 1.0.0\n\nA secure and convenient way to manage your school transport vouchers.',
      [{ text: 'OK' }]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="Settings" 
        subtitle="Manage your preferences"
        showBack
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Section */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Profile</Text>
          
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Ionicons name="person" size={20} color={COLORS.PRIMARY} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Edit Profile</Text>
              <Text style={styles.settingSubtitle}>Update your personal information</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY_500} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Ionicons name="school" size={20} color={COLORS.PRIMARY} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>School Information</Text>
              <Text style={styles.settingSubtitle}>View and update school details</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY_500} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Ionicons name="location" size={20} color={COLORS.PRIMARY} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Home Address</Text>
              <Text style={styles.settingSubtitle}>Update your pickup/dropoff location</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY_500} />
          </TouchableOpacity>
        </Card>

        {/* Notifications Section */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Ionicons name="car" size={20} color={COLORS.SUCCESS} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Ride Updates</Text>
              <Text style={styles.settingSubtitle}>Get notified about ride status</Text>
            </View>
            <Switch
              value={notificationSettings.rideUpdates}
              onValueChange={() => handleNotificationToggle('rideUpdates')}
              trackColor={{ false: COLORS.GRAY_300, true: COLORS.SUCCESS + '40' }}
              thumbColor={notificationSettings.rideUpdates ? COLORS.SUCCESS : COLORS.GRAY_500}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Ionicons name="card" size={20} color={COLORS.WARNING} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Voucher Expiry</Text>
              <Text style={styles.settingSubtitle}>Reminders before voucher expires</Text>
            </View>
            <Switch
              value={notificationSettings.voucherExpiry}
              onValueChange={() => handleNotificationToggle('voucherExpiry')}
              trackColor={{ false: COLORS.GRAY_300, true: COLORS.WARNING + '40' }}
              thumbColor={notificationSettings.voucherExpiry ? COLORS.WARNING : COLORS.GRAY_500}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Ionicons name="notifications" size={20} color={COLORS.PRIMARY} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>System Notifications</Text>
              <Text style={styles.settingSubtitle}>Important app updates and alerts</Text>
            </View>
            <Switch
              value={notificationSettings.systemNotifications}
              onValueChange={() => handleNotificationToggle('systemNotifications')}
              trackColor={{ false: COLORS.GRAY_300, true: COLORS.PRIMARY + '40' }}
              thumbColor={notificationSettings.systemNotifications ? COLORS.PRIMARY : COLORS.GRAY_500}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Ionicons name="megaphone" size={20} color={COLORS.GRAY_500} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Marketing Notifications</Text>
              <Text style={styles.settingSubtitle}>Promotional offers and updates</Text>
            </View>
            <Switch
              value={notificationSettings.marketingNotifications}
              onValueChange={() => handleNotificationToggle('marketingNotifications')}
              trackColor={{ false: COLORS.GRAY_300, true: COLORS.GRAY_500 + '40' }}
              thumbColor={notificationSettings.marketingNotifications ? COLORS.GRAY_500 : COLORS.GRAY_500}
            />
          </View>
        </Card>

        {/* Security Section */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Security</Text>
          
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Ionicons name="lock-closed" size={20} color={COLORS.PRIMARY} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Change Password</Text>
              <Text style={styles.settingSubtitle}>Update your account password</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY_500} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Ionicons name="finger-print" size={20} color={COLORS.PRIMARY} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Biometric Login</Text>
              <Text style={styles.settingSubtitle}>Use fingerprint or face ID</Text>
            </View>
            <Switch
              value={false}
              onValueChange={() => {/* Toggle biometric */}}
              trackColor={{ false: COLORS.GRAY_300, true: COLORS.PRIMARY + '40' }}
              thumbColor={COLORS.GRAY_500}
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Ionicons name="shield-checkmark" size={20} color={COLORS.PRIMARY} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Privacy Settings</Text>
              <Text style={styles.settingSubtitle}>Manage your privacy preferences</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY_500} />
          </TouchableOpacity>
        </Card>

        {/* Help & Support Section */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Help & Support</Text>
          
          <TouchableOpacity style={styles.settingItem} onPress={handleContactSupport}>
            <View style={styles.settingIcon}>
              <Ionicons name="help-circle" size={20} color={COLORS.PRIMARY} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Contact Support</Text>
              <Text style={styles.settingSubtitle}>Get help from our support team</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY_500} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Ionicons name="document-text" size={20} color={COLORS.PRIMARY} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>User Guide</Text>
              <Text style={styles.settingSubtitle}>Learn how to use the app</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY_500} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Ionicons name="chatbubbles" size={20} color={COLORS.PRIMARY} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>FAQ</Text>
              <Text style={styles.settingSubtitle}>Frequently asked questions</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY_500} />
          </TouchableOpacity>
        </Card>

        {/* Legal Section */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Legal</Text>
          
          <TouchableOpacity style={styles.settingItem} onPress={handlePrivacyPolicy}>
            <View style={styles.settingIcon}>
              <Ionicons name="shield" size={20} color={COLORS.PRIMARY} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Privacy Policy</Text>
              <Text style={styles.settingSubtitle}>How we protect your data</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY_500} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={handleTermsOfService}>
            <View style={styles.settingIcon}>
              <Ionicons name="document" size={20} color={COLORS.PRIMARY} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Terms of Service</Text>
              <Text style={styles.settingSubtitle}>App usage terms and conditions</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY_500} />
          </TouchableOpacity>
        </Card>

        {/* About Section */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>About</Text>
          
          <TouchableOpacity style={styles.settingItem} onPress={handleAboutApp}>
            <View style={styles.settingIcon}>
              <Ionicons name="information-circle" size={20} color={COLORS.PRIMARY} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>About Krive</Text>
              <Text style={styles.settingSubtitle}>App version and information</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY_500} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Ionicons name="star" size={20} color={COLORS.WARNING} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Rate App</Text>
              <Text style={styles.settingSubtitle}>Rate us on the app store</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY_500} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Ionicons name="share" size={20} color={COLORS.PRIMARY} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Share App</Text>
              <Text style={styles.settingSubtitle}>Share with friends and family</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY_500} />
          </TouchableOpacity>
        </Card>

        {/* Logout Button */}
        <View style={styles.logoutContainer}>
          <Button
            title="Logout"
            onPress={handleLogout}
            variant="danger"
            fullWidth
            style={styles.logoutButton}
          />
        </View>
      </ScrollView>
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
  },
  
  sectionCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  sectionTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.MD,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.PRIMARY + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
  },
  
  settingContent: {
    flex: 1,
  },
  
  settingTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  settingSubtitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  logoutContainer: {
    marginTop: SPACING.LG,
    marginBottom: SPACING.XL,
  },
  
  logoutButton: {
    marginTop: 0,
  },
});
