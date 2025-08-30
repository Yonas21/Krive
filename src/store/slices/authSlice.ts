import { StateCreator } from 'zustand';
import { User, AuthState, LoginForm, RegisterForm } from '../../types';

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
      
      // Mock response for now
      const mockUser: User = {
        uid: 'user-123',
        role: 'parent',
        phone: credentials.phone,
        name: 'John Doe',
        locale: 'en',
        parentChildren: [],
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
        uid: 'user-456',
        role: userData.role,
        phone: userData.phone,
        email: userData.email,
        name: userData.name,
        locale: 'en',
        parentChildren: [],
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
});
