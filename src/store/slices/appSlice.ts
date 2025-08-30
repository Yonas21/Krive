import { StateCreator } from 'zustand';
import { AppState } from '../../types';

export interface AppSlice extends AppState {
  // Additional app state
  userPreferences: {
    notifications: {
      push: boolean;
      sms: boolean;
      email: boolean;
    };
    quietHours: {
      enabled: boolean;
      start: string;
      end: string;
    };
    privacy: {
      locationTracking: boolean;
      analytics: boolean;
    };
  };
  
  // Actions
  setTheme: (theme: 'light' | 'dark') => void;
  setLanguage: (language: string) => void;
  setOnlineStatus: (isOnline: boolean) => void;
  setLastSync: (date: Date | null) => void;
  updateUserPreferences: (preferences: Partial<AppSlice['userPreferences']>) => void;
  toggleTheme: () => void;
  resetAppState: () => void;
}

export const appSlice: StateCreator<AppSlice> = (set, get) => ({
  // Initial state
  theme: 'light',
  language: 'en',
  isOnline: true,
  lastSync: null,
  userPreferences: {
    notifications: {
      push: true,
      sms: true,
      email: false,
    },
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '07:00',
    },
    privacy: {
      locationTracking: true,
      analytics: true,
    },
  },

  // Actions
  setTheme: (theme: 'light' | 'dark') => {
    set({ theme });
  },

  setLanguage: (language: string) => {
    set({ language });
  },

  setOnlineStatus: (isOnline: boolean) => {
    set({ isOnline });
  },

  setLastSync: (date: Date | null) => {
    set({ lastSync: date });
  },

  updateUserPreferences: (preferences: Partial<AppSlice['userPreferences']>) => {
    const currentPreferences = get().userPreferences;
    set({
      userPreferences: {
        ...currentPreferences,
        ...preferences,
      },
    });
  },

  toggleTheme: () => {
    const currentTheme = get().theme;
    set({ theme: currentTheme === 'light' ? 'dark' : 'light' });
  },

  resetAppState: () => {
    set({
      theme: 'light',
      language: 'en',
      isOnline: true,
      lastSync: null,
      userPreferences: {
        notifications: {
          push: true,
          sms: true,
          email: false,
        },
        quietHours: {
          enabled: false,
          start: '22:00',
          end: '07:00',
        },
        privacy: {
          locationTracking: true,
          analytics: true,
        },
      },
    });
  },
});

// Hook for easier access to app state
export const useAppState = (state: any) => ({
  theme: state.theme,
  language: state.language,
  isOnline: state.isOnline,
  lastSync: state.lastSync,
  userPreferences: state.userPreferences,
  setTheme: state.setTheme,
  setLanguage: state.setLanguage,
  setOnlineStatus: state.setOnlineStatus,
  setLastSync: state.setLastSync,
  updateUserPreferences: state.updateUserPreferences,
  toggleTheme: state.toggleTheme,
  resetAppState: state.resetAppState,
});
