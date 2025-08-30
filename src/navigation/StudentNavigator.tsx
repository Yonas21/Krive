import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants';

// Import real student screens
import { QRCodeScreen } from '../screens/student/QRCodeScreen';
import { StudentDashboardScreen } from '../screens/student/StudentDashboardScreen';
import { MyVouchersScreen } from '../screens/student/MyVouchersScreen';
import { StudentSettingsScreen } from '../screens/student/StudentSettingsScreen';

const Tab = createBottomTabNavigator();



export const StudentNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'StudentDashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'MyVouchers') {
            iconName = focused ? 'card' : 'card-outline';
          } else if (route.name === 'QRCode') {
            iconName = focused ? 'qr-code' : 'qr-code-outline';
          } else if (route.name === 'StudentSettings') {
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
        name="StudentDashboard" 
        component={StudentDashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen 
        name="MyVouchers" 
        component={MyVouchersScreen}
        options={{ title: 'Vouchers' }}
      />
      <Tab.Screen 
        name="QRCode" 
        component={QRCodeScreen}
        options={{ title: 'QR Code' }}
      />
      <Tab.Screen 
        name="StudentSettings" 
        component={StudentSettingsScreen}
        options={{ title: 'Settings' }}
      />
    </Tab.Navigator>
  );
};


