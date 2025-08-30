import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '../components/common/Header';
import { COLORS, TYPOGRAPHY, SPACING } from '../constants';

const Tab = createBottomTabNavigator();

// Placeholder screens for admin
const AdminDashboardScreen: React.FC = () => (
  <SafeAreaView style={styles.container}>
    <Header title="Admin Dashboard" subtitle="System overview" />
    <View style={styles.content}>
      <Text style={styles.placeholderText}>Admin Dashboard - Coming Soon</Text>
      <Text style={styles.subText}>View system statistics and manage operations.</Text>
    </View>
  </SafeAreaView>
);

const SchoolsScreen: React.FC = () => (
  <SafeAreaView style={styles.container}>
    <Header title="Schools" subtitle="Manage school data" />
    <View style={styles.content}>
      <Text style={styles.placeholderText}>Schools Screen - Coming Soon</Text>
      <Text style={styles.subText}>Manage school information and settings.</Text>
    </View>
  </SafeAreaView>
);

const RoutesScreen: React.FC = () => (
  <SafeAreaView style={styles.container}>
    <Header title="Routes" subtitle="Manage transport routes" />
    <View style={styles.content}>
      <Text style={styles.placeholderText}>Routes Screen - Coming Soon</Text>
      <Text style={styles.subText}>Create and manage transport routes.</Text>
    </View>
  </SafeAreaView>
);

const ReportsScreen: React.FC = () => (
  <SafeAreaView style={styles.container}>
    <Header title="Reports" subtitle="View system reports" />
    <View style={styles.content}>
      <Text style={styles.placeholderText}>Reports Screen - Coming Soon</Text>
      <Text style={styles.subText}>Generate and view system reports.</Text>
    </View>
  </SafeAreaView>
);

const AdminSettingsScreen: React.FC = () => (
  <SafeAreaView style={styles.container}>
    <Header title="Settings" subtitle="Admin preferences" />
    <View style={styles.content}>
      <Text style={styles.placeholderText}>Settings Screen - Coming Soon</Text>
      <Text style={styles.subText}>Manage admin account and system settings.</Text>
    </View>
  </SafeAreaView>
);

export const AdminNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'AdminDashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Schools') {
            iconName = focused ? 'school' : 'school-outline';
          } else if (route.name === 'Routes') {
            iconName = focused ? 'map' : 'map-outline';
          } else if (route.name === 'Reports') {
            iconName = focused ? 'bar-chart' : 'bar-chart-outline';
          } else if (route.name === 'AdminSettings') {
            iconName = focused ? 'settings' : 'settings-outline';
          } else {
            iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.PRIMARY,
        tabBarInactiveTintColor: COLORS.GRAY_500,
        tabBarStyle: {
          backgroundColor: COLORS.WHITE,
          borderTopColor: COLORS.BORDER,
          borderTopWidth: 1,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="AdminDashboard" 
        component={AdminDashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen 
        name="Schools" 
        component={SchoolsScreen}
        options={{ title: 'Schools' }}
      />
      <Tab.Screen 
        name="Routes" 
        component={RoutesScreen}
        options={{ title: 'Routes' }}
      />
      <Tab.Screen 
        name="Reports" 
        component={ReportsScreen}
        options={{ title: 'Reports' }}
      />
      <Tab.Screen 
        name="AdminSettings" 
        component={AdminSettingsScreen}
        options={{ title: 'Settings' }}
      />
    </Tab.Navigator>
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
