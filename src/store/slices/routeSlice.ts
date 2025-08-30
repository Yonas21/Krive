import { StateCreator } from 'zustand';
import { Route, RouteSession } from '../../types';

export interface RouteSlice {
  // State
  routes: Route[];
  currentSession: RouteSession | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchRoutes: () => Promise<void>;
  getRoute: (routeId: string) => Promise<Route>;
  startSession: (routeId: string, window: 'AM' | 'PM') => Promise<RouteSession>;
  endSession: (sessionId: string) => Promise<void>;
  setCurrentSession: (session: RouteSession | null) => void;
  clearError: () => void;
}

export const routeSlice: StateCreator<RouteSlice> = (set, get) => ({
  // Initial state
  routes: [],
  currentSession: null,
  isLoading: false,
  error: null,

  // Actions
  fetchRoutes: async () => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // const response = await routeService.getRoutes();
      
      // Mock data for now
      const mockRoutes: Route[] = [
        {
          routeId: 'route-1',
          schoolId: 'school-1',
          name: 'Route A - Addis Ababa Central',
          stops: [
            { stopId: 'stop-1', name: 'Bole', lat: 8.9806, lng: 38.7578, order: 1, estimatedTime: '07:00' },
            { stopId: 'stop-2', name: 'Kazanchis', lat: 9.0000, lng: 38.7500, order: 2, estimatedTime: '07:15' },
            { stopId: 'stop-3', name: 'Meskel Square', lat: 9.0167, lng: 38.7500, order: 3, estimatedTime: '07:30' },
            { stopId: 'stop-4', name: 'Piazza', lat: 9.0333, lng: 38.7500, order: 4, estimatedTime: '07:45' },
            { stopId: 'stop-5', name: 'St. Mary School', lat: 9.0500, lng: 38.7500, order: 5, estimatedTime: '08:00' },
          ],
          capacity: 50,
          windows: [
            { type: 'AM', start: '07:00', end: '08:00' },
            { type: 'PM', start: '15:00', end: '16:00' },
          ],
          providerId: 'provider-1',
          status: 'active',
          createdAt: new Date('2023-01-01'),
          updatedAt: new Date(),
        },
        {
          routeId: 'route-2',
          schoolId: 'school-1',
          name: 'Route B - Addis Ababa West',
          stops: [
            { stopId: 'stop-6', name: 'Kolfe', lat: 8.9500, lng: 38.7000, order: 1, estimatedTime: '07:00' },
            { stopId: 'stop-7', name: 'Kality', lat: 8.9000, lng: 38.7000, order: 2, estimatedTime: '07:20' },
            { stopId: 'stop-8', name: 'Akaki', lat: 8.8500, lng: 38.7000, order: 3, estimatedTime: '07:40' },
            { stopId: 'stop-9', name: 'St. Mary School', lat: 9.0500, lng: 38.7500, order: 4, estimatedTime: '08:00' },
          ],
          capacity: 40,
          windows: [
            { type: 'AM', start: '07:00', end: '08:00' },
            { type: 'PM', start: '15:00', end: '16:00' },
          ],
          providerId: 'provider-1',
          status: 'active',
          createdAt: new Date('2023-01-01'),
          updatedAt: new Date(),
        },
        {
          routeId: 'route-3',
          schoolId: 'school-1',
          name: 'Route C - Addis Ababa East',
          stops: [
            { stopId: 'stop-10', name: 'Bole Airport', lat: 8.9806, lng: 38.8000, order: 1, estimatedTime: '07:00' },
            { stopId: 'stop-11', name: 'CMC', lat: 9.0000, lng: 38.8000, order: 2, estimatedTime: '07:15' },
            { stopId: 'stop-12', name: 'Summit', lat: 9.0167, lng: 38.8000, order: 3, estimatedTime: '07:30' },
            { stopId: 'stop-13', name: 'St. Mary School', lat: 9.0500, lng: 38.7500, order: 4, estimatedTime: '08:00' },
          ],
          capacity: 35,
          windows: [
            { type: 'AM', start: '07:00', end: '08:00' },
            { type: 'PM', start: '15:00', end: '16:00' },
          ],
          providerId: 'provider-2',
          status: 'active',
          createdAt: new Date('2023-01-01'),
          updatedAt: new Date(),
        },
      ];

      set({ routes: mockRoutes, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch routes',
      });
    }
  },

  getRoute: async (routeId: string) => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // const response = await routeService.getRoute(routeId);
      
      const route = get().routes.find(r => r.routeId === routeId);
      if (!route) {
        throw new Error('Route not found');
      }

      set({ isLoading: false });
      return route;
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to get route',
      });
      throw error;
    }
  },

  startSession: async (routeId: string, window: 'AM' | 'PM') => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // const response = await routeService.startSession(routeId, window);
      
      // Mock response for now
      const mockSession: RouteSession = {
        sessionId: `session-${Date.now()}`,
        routeId,
        driverId: 'driver-123', // Get from auth state
        date: new Date(),
        window,
        status: 'active',
        validations: [],
        startTime: new Date(),
      };

      set({ currentSession: mockSession, isLoading: false });
      return mockSession;
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to start session',
      });
      throw error;
    }
  },

  endSession: async (sessionId: string) => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // await routeService.endSession(sessionId);
      
      const currentSession = get().currentSession;
      if (currentSession && currentSession.sessionId === sessionId) {
        set({ 
          currentSession: { ...currentSession, status: 'completed', endTime: new Date() },
          isLoading: false 
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to end session',
      });
      throw error;
    }
  },

  setCurrentSession: (session: RouteSession | null) => {
    set({ currentSession: session });
  },

  clearError: () => {
    set({ error: null });
  },
});

// Hook for easier access to route state
export const useRouteStore = (state: any) => ({
  routes: state.routes,
  currentSession: state.currentSession,
  isLoading: state.isLoading,
  error: state.error,
  fetchRoutes: state.fetchRoutes,
  getRoute: state.getRoute,
  startSession: state.startSession,
  endSession: state.endSession,
  setCurrentSession: state.setCurrentSession,
  clearError: state.clearError,
});
