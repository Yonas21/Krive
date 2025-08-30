import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '../components/common/Header';
import { COLORS, TYPOGRAPHY, SPACING } from '../constants';

// Import real driver screens
import { QRScannerScreen } from '../screens/driver/QRScannerScreen';
import { RouteScreen } from '../screens/driver/RouteScreen';
import { DriverDashboardScreen } from '../screens/driver/DriverDashboardScreen';

const Tab = createBottomTabNavigator();

// Placeholder screens for driver
const ReportsScreen: React.FC = () => (
  <SafeAreaView style={styles.container}>
    <Header title="Reports" subtitle="View ride reports" />
    <View style={styles.content}>
      <Text style={styles.placeholderText}>Reports Screen - Coming Soon</Text>
      <Text style={styles.subText}>View daily reports and ride statistics.</Text>
    </View>
  </SafeAreaView>
);

const DriverSettingsScreen: React.FC = () => (
  <SafeAreaView style={styles.container}>
    <Header title="Settings" subtitle="Driver preferences" />
    <View style={styles.content}>
      <Text style={styles.placeholderText}>Settings Screen - Coming Soon</Text>
      <Text style={styles.subText}>Manage your driver account settings.</Text>
    </View>
  </SafeAreaView>
);

export const DriverNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'DriverDashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Routes') {
            iconName = focused ? 'map' : 'map-outline';
          } else if (route.name === 'Scan') {
            iconName = focused ? 'qr-code' : 'qr-code-outline';
          } else if (route.name === 'Reports') {
            iconName = focused ? 'bar-chart' : 'bar-chart-outline';
          } else if (route.name === 'DriverSettings') {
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
        name="DriverDashboard" 
        component={DriverDashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen 
        name="Routes" 
        component={RouteScreen}
        options={{ title: 'Routes' }}
      />
      <Tab.Screen 
        name="Scan" 
        component={QRScannerScreen}
        options={{ title: 'Scan' }}
      />
      <Tab.Screen 
        name="Reports" 
        component={ReportsScreen}
        options={{ title: 'Reports' }}
      />
      <Tab.Screen 
        name="DriverSettings" 
        component={DriverSettingsScreen}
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
