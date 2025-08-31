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
import { useAuthStore, useAppState } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

interface SettingItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
  type: 'toggle' | 'navigate' | 'action';
  value?: boolean;
  onPress?: () => void;
  onToggle?: (value: boolean) => void;
}

export const SettingsScreen: React.FC = () => {
  const { user, logout, clearAllData } = useAuthStore();
  const { theme, setTheme, language, setLanguage } = useAppState();
  const [notifications, setNotifications] = useState({
    push: true,
    sms: true,
    email: false,
  });
  const [privacy, setPrivacy] = useState({
    locationTracking: true,
    analytics: true,
  });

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

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action cannot be undone. All your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // TODO: Implement account deletion
            console.log('Delete account');
          },
        },
      ]
    );
  };

  const handleResetDemo = () => {
    Alert.alert(
      'Reset Demo',
      'This will log you out and clear all demo data. You can then start fresh with the login flow.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
          },
        },
      ]
    );
  };

  const settingsSections: { title: string; items: SettingItem[] }[] = [
    {
      title: 'Account',
      items: [
        {
          id: 'profile',
          title: 'Profile',
          subtitle: 'Edit your personal information',
          icon: 'person',
          type: 'navigate',
          onPress: () => {/* Navigate to profile */},
        },
        {
          id: 'children',
          title: 'Children',
          subtitle: 'Manage your children\'s profiles',
          icon: 'people',
          type: 'navigate',
          onPress: () => {/* Navigate to children */},
        },
        {
          id: 'language',
          title: 'Language',
          subtitle: language === 'en' ? 'English' : 'Amharic',
          icon: 'language',
          type: 'navigate',
          onPress: () => {
            setLanguage(language === 'en' ? 'am' : 'en');
          },
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          id: 'theme',
          title: 'Dark Mode',
          subtitle: 'Use dark theme',
          icon: 'moon',
          type: 'toggle',
          value: theme === 'dark',
          onToggle: (value) => setTheme(value ? 'dark' : 'light'),
        },
        {
          id: 'push_notifications',
          title: 'Push Notifications',
          subtitle: 'Receive push notifications',
          icon: 'notifications',
          type: 'toggle',
          value: notifications.push,
          onToggle: (value) => setNotifications({ ...notifications, push: value }),
        },
        {
          id: 'sms_notifications',
          title: 'SMS Notifications',
          subtitle: 'Receive SMS alerts',
          icon: 'chatbubble',
          type: 'toggle',
          value: notifications.sms,
          onToggle: (value) => setNotifications({ ...notifications, sms: value }),
        },
        {
          id: 'email_notifications',
          title: 'Email Notifications',
          subtitle: 'Receive email updates',
          icon: 'mail',
          type: 'toggle',
          value: notifications.email,
          onToggle: (value) => setNotifications({ ...notifications, email: value }),
        },
      ],
    },
    {
      title: 'Privacy & Security',
      items: [
        {
          id: 'location_tracking',
          title: 'Location Tracking',
          subtitle: 'Allow location access for better service',
          icon: 'location',
          type: 'toggle',
          value: privacy.locationTracking,
          onToggle: (value) => setPrivacy({ ...privacy, locationTracking: value }),
        },
        {
          id: 'analytics',
          title: 'Analytics',
          subtitle: 'Help improve the app with usage data',
          icon: 'analytics',
          type: 'toggle',
          value: privacy.analytics,
          onToggle: (value) => setPrivacy({ ...privacy, analytics: value }),
        },
        {
          id: 'change_password',
          title: 'Change Password',
          subtitle: 'Update your account password',
          icon: 'lock-closed',
          type: 'navigate',
          onPress: () => {/* Navigate to change password */},
        },
        {
          id: 'two_factor',
          title: 'Two-Factor Authentication',
          subtitle: 'Add extra security to your account',
          icon: 'shield-checkmark',
          type: 'navigate',
          onPress: () => {/* Navigate to 2FA setup */},
        },
      ],
    },
    {
      title: 'Support & Legal',
      items: [
        {
          id: 'help',
          title: 'Help & Support',
          subtitle: 'Get help and contact support',
          icon: 'help-circle',
          type: 'navigate',
          onPress: () => {/* Navigate to help */},
        },
        {
          id: 'faq',
          title: 'FAQ',
          subtitle: 'Frequently asked questions',
          icon: 'document-text',
          type: 'navigate',
          onPress: () => {/* Navigate to FAQ */},
        },
        {
          id: 'terms',
          title: 'Terms of Service',
          subtitle: 'Read our terms and conditions',
          icon: 'document',
          type: 'navigate',
          onPress: () => {/* Navigate to terms */},
        },
        {
          id: 'privacy_policy',
          title: 'Privacy Policy',
          subtitle: 'How we handle your data',
          icon: 'shield',
          type: 'navigate',
          onPress: () => {/* Navigate to privacy policy */},
        },
        {
          id: 'about',
          title: 'About',
          subtitle: 'App version and information',
          icon: 'information-circle',
          type: 'navigate',
          onPress: () => {/* Navigate to about */},
        },
      ],
    },
    {
      title: 'Account Actions',
      items: [
        {
          id: 'export_data',
          title: 'Export Data',
          subtitle: 'Download your data',
          icon: 'download',
          type: 'action',
          onPress: () => {/* Export data */},
        },
        {
          id: 'delete_account',
          title: 'Delete Account',
          subtitle: 'Permanently delete your account',
          icon: 'trash',
          type: 'action',
          onPress: handleDeleteAccount,
        },
        {
          id: 'logout',
          title: 'Logout',
          subtitle: 'Sign out of your account',
          icon: 'log-out',
          type: 'action',
          onPress: handleLogout,
        },
      ],
    },
    {
      title: 'Demo Mode',
      items: [
        {
          id: 'reset_demo',
          title: 'Reset Demo',
          subtitle: 'Clear demo data and return to login',
          icon: 'refresh',
          type: 'action',
          onPress: handleResetDemo,
        },
      ],
    },
  ];

  const renderSettingItem = (item: SettingItem) => {
    return (
      <TouchableOpacity
        key={item.id}
        style={styles.settingItem}
        onPress={item.onPress}
        disabled={item.type === 'toggle'}
      >
        <View style={styles.settingIcon}>
          <Ionicons name={item.icon as any} size={24} color={COLORS.PRIMARY} />
        </View>
        
        <View style={styles.settingContent}>
          <Text style={styles.settingTitle}>{item.title}</Text>
          {item.subtitle && (
            <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
          )}
        </View>

        {item.type === 'toggle' ? (
          <Switch
            value={item.value}
            onValueChange={item.onToggle}
            trackColor={{ false: COLORS.GRAY_300, true: COLORS.PRIMARY + '40' }}
            thumbColor={item.value ? COLORS.PRIMARY : COLORS.GRAY_400}
          />
        ) : (
          <Ionicons 
            name="chevron-forward" 
            size={20} 
            color={COLORS.GRAY_400} 
          />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="Settings" 
        subtitle="Manage your preferences"
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* User Profile Card */}
        <View style={styles.profileContainer}>
          <Card style={styles.profileCard}>
            <View style={styles.profileInfo}>
              <View style={styles.profileAvatar}>
                <Text style={styles.profileInitial}>
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
              <View style={styles.profileDetails}>
                <Text style={styles.profileName}>{user?.name || 'User'}</Text>
                <Text style={styles.profileEmail}>{user?.email || user?.phone}</Text>
                <Text style={styles.profileRole}>
                  {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1) || 'Parent'}
                </Text>
              </View>
            </View>
            <TouchableOpacity style={styles.editProfileButton}>
              <Ionicons name="create-outline" size={20} color={COLORS.PRIMARY} />
            </TouchableOpacity>
          </Card>
        </View>

        {/* Settings Sections */}
        <View style={styles.settingsContainer}>
          {settingsSections.map((section, index) => (
            <View key={section.title} style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Card style={styles.sectionCard}>
                {section.items.map((item, itemIndex) => (
                  <View key={item.id}>
                    {renderSettingItem(item)}
                    {itemIndex < section.items.length - 1 && (
                      <View style={styles.separator} />
                    )}
                  </View>
                ))}
              </Card>
            </View>
          ))}
        </View>

        {/* App Version */}
        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>Krive App v1.0.0</Text>
          <Text style={styles.copyrightText}>© 2024 Krive Technologies</Text>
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
    paddingBottom: SPACING.XL,
  },
  
  profileContainer: {
    paddingHorizontal: SPACING.LG,
    paddingTop: SPACING.MD,
  },
  
  profileCard: {
    padding: SPACING.LG,
  },
  
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  profileAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.PRIMARY + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
  },
  
  profileInitial: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.PRIMARY,
  },
  
  profileDetails: {
    flex: 1,
  },
  
  profileName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  profileEmail: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.XS,
  },
  
  profileRole: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.PRIMARY,
    backgroundColor: COLORS.PRIMARY + '20',
    paddingHorizontal: SPACING.SM,
    paddingVertical: SPACING.XS,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  
  editProfileButton: {
    padding: SPACING.SM,
  },
  
  settingsContainer: {
    paddingHorizontal: SPACING.LG,
    paddingTop: SPACING.LG,
  },
  
  section: {
    marginBottom: SPACING.LG,
  },
  
  sectionTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.SM,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  
  sectionCard: {
    padding: 0,
  },
  
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.LG,
  },
  
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.GRAY_100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
  },
  
  settingContent: {
    flex: 1,
  },
  
  settingTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.BASE,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  settingSubtitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  separator: {
    height: 1,
    backgroundColor: COLORS.BORDER,
    marginLeft: 56 + SPACING.MD, // icon width + margin
  },
  
  versionContainer: {
    alignItems: 'center',
    paddingTop: SPACING.XL,
    paddingBottom: SPACING.LG,
  },
  
  versionText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.XS,
  },
  
  copyrightText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
});
