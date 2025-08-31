import React, { useEffect } from 'react';
import { Alert } from 'react-native';
import { useAuthStore } from '../../store';

export const DevUtils: React.FC = () => {
  const { clearAllData, isAuthenticated } = useAuthStore();

  useEffect(() => {
    // For demo purposes, you can uncomment this to always start fresh
    // clearAllData();
    
    // Or show an alert to let user choose
    if (isAuthenticated) {
      Alert.alert(
        'Demo Mode',
        'You are currently logged in. Would you like to reset and start fresh?',
        [
          { text: 'Stay Logged In', style: 'cancel' },
          {
            text: 'Reset Demo',
            style: 'destructive',
            onPress: async () => {
              await clearAllData();
            },
          },
        ]
      );
    }
  }, [isAuthenticated, clearAllData]);

  return null; // This component doesn't render anything
};
