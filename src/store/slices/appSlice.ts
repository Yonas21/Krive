import { StateCreator } from 'zustand';
import { AppState, School, Provider } from '../../types';

export interface AppSlice extends AppState {
  // Additional state for schools and providers
  schools: School[];
  providers: Provider[];
  selectedSchool: School | null;
  selectedProvider: Provider | null;

  // Actions
  setTheme: (theme: 'light' | 'dark') => void;
  setLanguage: (language: string) => void;
  setUserPreferences: (preferences: Record<string, any>) => void;
  fetchSchools: () => Promise<void>;
  fetchProviders: () => Promise<void>;
  setSelectedSchool: (school: School | null) => void;
  setSelectedProvider: (provider: Provider | null) => void;
}

export const appSlice: StateCreator<AppSlice> = (set, get) => ({
  // Initial state
  theme: 'light',
  language: 'en',
  userPreferences: {},
  schools: [],
  providers: [],
  selectedSchool: null,
  selectedProvider: null,

  // Actions
  setTheme: (theme: 'light' | 'dark') => {
    set({ theme });
  },

  setLanguage: (language: string) => {
    set({ language });
  },

  setUserPreferences: (preferences: Record<string, any>) => {
    set({ userPreferences: { ...get().userPreferences, ...preferences } });
  },

  fetchSchools: async () => {
    try {
      // TODO: Implement actual API call
      // const response = await schoolService.getSchools();
      
      // Mock data for now
      const mockSchools: School[] = [
        {
          schoolId: 'school-1',
          name: 'St. Mary School',
          address: 'Addis Ababa, Ethiopia',
          contact: {
            phone: '+251911234567',
            email: 'info@stmaryschool.edu.et',
            address: 'Bole, Addis Ababa, Ethiopia',
          },
          locales: ['en', 'am'],
          termsUrl: 'https://stmaryschool.edu.et/terms',
          status: 'active',
          createdAt: new Date('2020-01-01'),
          updatedAt: new Date(),
        },
        {
          schoolId: 'school-2',
          name: 'Unity School',
          address: 'Addis Ababa, Ethiopia',
          contact: {
            phone: '+251922345678',
            email: 'info@unityschool.edu.et',
            address: 'Kazanchis, Addis Ababa, Ethiopia',
          },
          locales: ['en', 'am'],
          termsUrl: 'https://unityschool.edu.et/terms',
          status: 'active',
          createdAt: new Date('2020-01-01'),
          updatedAt: new Date(),
        },
        {
          schoolId: 'school-3',
          name: 'Hope Academy',
          address: 'Addis Ababa, Ethiopia',
          contact: {
            phone: '+251933456789',
            email: 'info@hopeacademy.edu.et',
            address: 'Meskel Square, Addis Ababa, Ethiopia',
          },
          locales: ['en', 'am'],
          termsUrl: 'https://hopeacademy.edu.et/terms',
          status: 'active',
          createdAt: new Date('2020-01-01'),
          updatedAt: new Date(),
        },
      ];

      set({ schools: mockSchools });
    } catch (error) {
      console.error('Failed to fetch schools:', error);
    }
  },

  fetchProviders: async () => {
    try {
      // TODO: Implement actual API call
      // const response = await providerService.getProviders();
      
      // Mock data for now
      const mockProviders: Provider[] = [
        {
          providerId: 'provider-1',
          name: 'Safe Transport Services',
          payoutAccount: {
            type: 'bank',
            accountNumber: '1234567890',
            accountName: 'Safe Transport Services',
            bankName: 'Commercial Bank of Ethiopia',
          },
          docs: [
            {
              type: 'license',
              url: 'https://example.com/license.pdf',
              expiryDate: new Date('2025-12-31'),
              status: 'valid',
            },
            {
              type: 'insurance',
              url: 'https://example.com/insurance.pdf',
              expiryDate: new Date('2024-12-31'),
              status: 'valid',
            },
          ],
          status: 'active',
          createdAt: new Date('2023-01-01'),
          updatedAt: new Date(),
        },
        {
          providerId: 'provider-2',
          name: 'Reliable Bus Company',
          payoutAccount: {
            type: 'mobile_money',
            accountNumber: '+251911234567',
            accountName: 'Reliable Bus Company',
          },
          docs: [
            {
              type: 'license',
              url: 'https://example.com/license2.pdf',
              expiryDate: new Date('2025-06-30'),
              status: 'valid',
            },
            {
              type: 'inspection',
              url: 'https://example.com/inspection.pdf',
              expiryDate: new Date('2024-06-30'),
              status: 'valid',
            },
          ],
          status: 'active',
          createdAt: new Date('2023-02-01'),
          updatedAt: new Date(),
        },
      ];

      set({ providers: mockProviders });
    } catch (error) {
      console.error('Failed to fetch providers:', error);
    }
  },

  setSelectedSchool: (school: School | null) => {
    set({ selectedSchool: school });
  },

  setSelectedProvider: (provider: Provider | null) => {
    set({ selectedProvider: provider });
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
