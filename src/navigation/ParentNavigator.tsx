import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Parent Screens (to be created)
import { ParentDashboardScreen } from '../screens/parent/ParentDashboardScreen';
import { ChildrenScreen } from '../screens/parent/ChildrenScreen';
import { VouchersScreen } from '../screens/parent/VouchersScreen';
import { PaymentScreen } from '../screens/parent/PaymentScreen';
import { NotificationsScreen } from '../screens/parent/NotificationsScreen';
import { SettingsScreen } from '../screens/parent/SettingsScreen';

import { ParentStackParamList } from '../types';
import { COLORS } from '../constants';

const Tab = createBottomTabNavigator<ParentStackParamList>();

export const ParentNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'ParentDashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Children') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'Vouchers') {
            iconName = focused ? 'card' : 'card-outline';
          } else if (route.name === 'Payments') {
            iconName = focused ? 'wallet' : 'wallet-outline';
          } else if (route.name === 'Notifications') {
            iconName = focused ? 'notifications' : 'notifications-outline';
          } else if (route.name === 'Settings') {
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
        name="ParentDashboard" 
        component={ParentDashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen 
        name="Children" 
        component={ChildrenScreen}
        options={{ title: 'Children' }}
      />
      <Tab.Screen 
        name="Vouchers" 
        component={VouchersScreen}
        options={{ title: 'Vouchers' }}
      />
      <Tab.Screen 
        name="Payments" 
        component={PaymentScreen}
        options={{ title: 'Payments' }}
      />
      <Tab.Screen 
        name="Notifications" 
        component={NotificationsScreen}
        options={{ title: 'Notifications' }}
      />
      <Tab.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
    </Tab.Navigator>
  );
};
