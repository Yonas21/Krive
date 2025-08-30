import { StateCreator } from 'zustand';

export interface OfflineSlice {
  // State
  offlineData: {
    vouchers: any[];
    validations: any[];
    pendingActions: any[];
  };
  isOnline: boolean;
  lastSync: Date | null;
  syncInProgress: boolean;
  error: string | null;

  // Actions
  setOfflineData: (data: Partial<OfflineSlice['offlineData']>) => void;
  addPendingAction: (action: any) => void;
  removePendingAction: (actionId: string) => void;
  setOnlineStatus: (isOnline: boolean) => void;
  setLastSync: (date: Date | null) => void;
  startSync: () => Promise<void>;
  clearOfflineData: () => void;
  clearError: () => void;
}

export const offlineSlice: StateCreator<OfflineSlice> = (set, get) => ({
  // Initial state
  offlineData: {
    vouchers: [],
    validations: [],
    pendingActions: [],
  },
  isOnline: true,
  lastSync: null,
  syncInProgress: false,
  error: null,

  // Actions
  setOfflineData: (data: Partial<OfflineSlice['offlineData']>) => {
    const currentData = get().offlineData;
    set({
      offlineData: {
        ...currentData,
        ...data,
      },
    });
  },

  addPendingAction: (action: any) => {
    const { offlineData } = get();
    const updatedPendingActions = [...offlineData.pendingActions, action];
    
    set({
      offlineData: {
        ...offlineData,
        pendingActions: updatedPendingActions,
      },
    });
  },

  removePendingAction: (actionId: string) => {
    const { offlineData } = get();
    const updatedPendingActions = offlineData.pendingActions.filter(
      action => action.id !== actionId
    );
    
    set({
      offlineData: {
        ...offlineData,
        pendingActions: updatedPendingActions,
      },
    });
  },

  setOnlineStatus: (isOnline: boolean) => {
    set({ isOnline });
  },

  setLastSync: (date: Date | null) => {
    set({ lastSync: date });
  },

  startSync: async () => {
    try {
      set({ syncInProgress: true, error: null });
      
      // TODO: Implement actual sync logic
      // 1. Upload pending validations
      // 2. Download latest vouchers
      // 3. Process pending actions
      
      // Mock sync for now
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      set({ 
        syncInProgress: false,
        lastSync: new Date(),
        offlineData: {
          vouchers: [],
          validations: [],
          pendingActions: [],
        },
      });
    } catch (error) {
      set({
        syncInProgress: false,
        error: error instanceof Error ? error.message : 'Sync failed',
      });
    }
  },

  clearOfflineData: () => {
    set({
      offlineData: {
        vouchers: [],
        validations: [],
        pendingActions: [],
      },
    });
  },

  clearError: () => {
    set({ error: null });
  },
});

// Hook for easier access to offline state
export const useOfflineStore = (state: any) => ({
  offlineData: state.offlineData,
  isOnline: state.isOnline,
  lastSync: state.lastSync,
  syncInProgress: state.syncInProgress,
  error: state.error,
  setOfflineData: state.setOfflineData,
  addPendingAction: state.addPendingAction,
  removePendingAction: state.removePendingAction,
  setOnlineStatus: state.setOnlineStatus,
  setLastSync: state.setLastSync,
  startSync: state.startSync,
  clearOfflineData: state.clearOfflineData,
  clearError: state.clearError,
});
