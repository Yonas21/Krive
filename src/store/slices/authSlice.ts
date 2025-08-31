import { StateCreator } from 'zustand';
import { User, AuthState, LoginForm, RegisterForm } from '../../types';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AuthSlice extends AuthState {
  // Actions
  login: (credentials: LoginForm) => Promise<void>;
  register: (userData: RegisterForm) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  clearUser: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  refreshToken: () => Promise<void>;
  updateUserProfile: (updates: Partial<User>) => Promise<void>;
  clearAllData: () => Promise<void>;
}

export const authSlice: StateCreator<AuthSlice> = (set, get) => ({
  // Initial state
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  // Actions
  login: async (credentials: LoginForm) => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // const response = await authService.login(credentials);
      
      // Mock response based on phone number to simulate different user roles
      let mockUser: User;
      
      if (credentials.phone.includes('parent')) {
        mockUser = {
          uid: 'parent-123',
          role: 'parent',
          phone: credentials.phone,
          email: 'parent@example.com',
          name: 'Abebe Kebede',
          locale: 'en',
          parentChildren: ['child-1', 'child-2'],
          schoolId: 'school-1',
          createdAt: new Date('2023-01-15'),
          updatedAt: new Date(),
        };
      } else if (credentials.phone.includes('driver')) {
        mockUser = {
          uid: 'driver-123',
          role: 'driver',
          phone: credentials.phone,
          email: 'driver@example.com',
          name: 'John Smith',
          locale: 'en',
          providerId: 'provider-1',
          schoolId: 'school-1',
          createdAt: new Date('2023-02-20'),
          updatedAt: new Date(),
        };
      } else if (credentials.phone.includes('student')) {
        mockUser = {
          uid: 'student-123',
          role: 'student',
          phone: credentials.phone,
          email: 'student@example.com',
          name: 'Kidist Abebe',
          locale: 'en',
          schoolId: 'school-1',
          createdAt: new Date('2023-03-10'),
          updatedAt: new Date(),
        };
      } else if (credentials.phone.includes('admin')) {
        mockUser = {
          uid: 'admin-123',
          role: 'school_admin',
          phone: credentials.phone,
          email: 'admin@school.com',
          name: 'Admin User',
          locale: 'en',
          schoolId: 'school-1',
          createdAt: new Date('2023-01-01'),
          updatedAt: new Date(),
        };
      } else if (credentials.phone.includes('911234567')) {
        // Parent demo user
        mockUser = {
          uid: 'parent-123',
          role: 'parent',
          phone: credentials.phone,
          email: 'parent@example.com',
          name: 'Abebe Kebede',
          locale: 'en',
          parentChildren: ['child-1', 'child-2'],
          schoolId: 'school-1',
          createdAt: new Date('2023-01-15'),
          updatedAt: new Date(),
        };
      } else if (credentials.phone.includes('922345678')) {
        // Driver demo user
        mockUser = {
          uid: 'driver-123',
          role: 'driver',
          phone: credentials.phone,
          email: 'driver@example.com',
          name: 'John Smith',
          locale: 'en',
          providerId: 'provider-1',
          schoolId: 'school-1',
          createdAt: new Date('2023-02-20'),
          updatedAt: new Date(),
        };
      } else if (credentials.phone.includes('933456789')) {
        // Student demo user
        mockUser = {
          uid: 'student-123',
          role: 'student',
          phone: credentials.phone,
          email: 'student@example.com',
          name: 'Kidist Abebe',
          locale: 'en',
          schoolId: 'school-1',
          createdAt: new Date('2023-03-10'),
          updatedAt: new Date(),
        };
      } else if (credentials.phone.includes('944567890')) {
        // Admin demo user
        mockUser = {
          uid: 'admin-123',
          role: 'school_admin',
          phone: credentials.phone,
          email: 'admin@school.com',
          name: 'Admin User',
          locale: 'en',
          schoolId: 'school-1',
          createdAt: new Date('2023-01-01'),
          updatedAt: new Date(),
        };
      } else {
        // Default parent user
        mockUser = {
          uid: 'user-123',
          role: 'parent',
          phone: credentials.phone,
          email: 'user@example.com',
          name: 'Default User',
          locale: 'en',
          parentChildren: ['child-1'],
          schoolId: 'school-1',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }

      set({
        user: mockUser,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Login failed',
      });
    }
  },

  register: async (userData: RegisterForm) => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // const response = await authService.register(userData);
      
      // Mock response for now
      const mockUser: User = {
        uid: `user-${Date.now()}`,
        role: userData.role,
        phone: userData.phone,
        email: userData.email,
        name: userData.name,
        locale: 'en',
        parentChildren: userData.role === 'parent' ? [] : undefined,
        providerId: userData.role === 'driver' ? 'provider-1' : undefined,
        schoolId: 'school-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      set({
        user: mockUser,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Registration failed',
      });
    }
  },

  logout: () => {
    set({
      user: null,
      isAuthenticated: false,
      error: null,
    });
  },

  setUser: (user: User) => {
    set({
      user,
      isAuthenticated: true,
    });
  },

  clearUser: () => {
    set({
      user: null,
      isAuthenticated: false,
    });
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  setError: (error: string | null) => {
    set({ error });
  },

  clearError: () => {
    set({ error: null });
  },

  refreshToken: async () => {
    try {
      set({ isLoading: true });
      
      // TODO: Implement actual token refresh
      // const response = await authService.refreshToken();
      
      // For now, just update the user's updatedAt
      const currentUser = get().user;
      if (currentUser) {
        set({
          user: { ...currentUser, updatedAt: new Date() },
          isLoading: false,
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Token refresh failed',
      });
    }
  },

  updateUserProfile: async (updates: Partial<User>) => {
    try {
      set({ isLoading: true });
      
      // TODO: Implement actual API call
      // const response = await authService.updateProfile(updates);
      
      const currentUser = get().user;
      if (currentUser) {
        const updatedUser = { ...currentUser, ...updates, updatedAt: new Date() };
        set({
          user: updatedUser,
          isLoading: false,
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Profile update failed',
      });
    }
  },

  clearAllData: async () => {
    try {
      await AsyncStorage.clear();
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to clear all data',
      });
    }
  },
});
