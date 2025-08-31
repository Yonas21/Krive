import React, { useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuthStore } from '../store';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

// Auth Screens
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';

// Main App Screens (to be created)
import { ParentNavigator } from './ParentNavigator';
import { DriverNavigator } from './DriverNavigator';
import { StudentNavigator } from './StudentNavigator';
import { AdminNavigator } from './AdminNavigator';

import { RootStackParamList } from '../types';

const Stack = createStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  const { isAuthenticated, user, isLoading } = useAuthStore();
  const navigationRef = useRef<any>(null);

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading..." />;
  }

  const getRouteForUser = () => {
    if (!isAuthenticated || !user) {
      return 'Auth';
    }

    switch (user.role) {
      case 'parent':
        return 'Parent';
      case 'driver':
      case 'conductor':
        return 'Driver';
      case 'student':
        return 'Student';
      case 'school_admin':
      case 'provider_admin':
      case 'krive_admin':
        return 'Admin';
      default:
        return 'Auth';
    }
  };

  // Handle navigation when auth state changes
  useEffect(() => {
    if (navigationRef.current && isAuthenticated && user) {
      const routeName = getRouteForUser();
      console.log('Navigating to:', routeName, 'for user role:', user.role);
      navigationRef.current.navigate(routeName);
    }
  }, [isAuthenticated, user]);

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        initialRouteName="Auth"
        screenOptions={{
          headerShown: false,
        }}
      >
        {/* Auth Stack */}
        <Stack.Screen name="Auth" component={AuthNavigator} />
        
        {/* Role-based Navigators */}
        <Stack.Screen name="Parent" component={ParentNavigator} />
        <Stack.Screen name="Driver" component={DriverNavigator} />
        <Stack.Screen name="Student" component={StudentNavigator} />
        <Stack.Screen name="Admin" component={AdminNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

// Auth Navigator
const AuthStack = createStackNavigator();

const AuthNavigator: React.FC = () => {
  return (
    <AuthStack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
};
