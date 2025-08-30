import { StateCreator } from 'zustand';
import { Child, ChildForm } from '../../types';

export interface ChildSlice {
  // State
  children: Child[];
  selectedChild: Child | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchChildren: () => Promise<void>;
  createChild: (childData: ChildForm) => Promise<Child>;
  updateChild: (childId: string, updates: Partial<Child>) => Promise<void>;
  deleteChild: (childId: string) => Promise<void>;
  setSelectedChild: (child: Child | null) => void;
  clearError: () => void;
}

export const childSlice: StateCreator<ChildSlice> = (set, get) => ({
  // Initial state
  children: [],
  selectedChild: null,
  isLoading: false,
  error: null,

  // Actions
  fetchChildren: async () => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // const response = await childService.getChildren();
      
      // Mock data for now
      const mockChildren: Child[] = [
        {
          childId: 'child-1',
          name: 'Abebe Kebede',
          dob: new Date('2015-03-15'),
          schoolId: 'school-1',
          grade: 'Grade 5',
          photoUrl: undefined,
          guardianIds: ['parent-123', 'user-123'],
          routeId: 'route-1',
          studentCode: 'STU001',
          emergencyContact: {
            name: 'Kebede Abebe',
            phone: '+251911234567',
            relationship: 'Father',
          },
          createdAt: new Date('2023-01-15'),
          updatedAt: new Date(),
        },
        {
          childId: 'child-2',
          name: 'Kidist Abebe',
          dob: new Date('2017-07-22'),
          schoolId: 'school-1',
          grade: 'Grade 3',
          photoUrl: undefined,
          guardianIds: ['parent-123'],
          routeId: 'route-2',
          studentCode: 'STU002',
          emergencyContact: {
            name: 'Abebe Kebede',
            phone: '+251911234567',
            relationship: 'Father',
          },
          createdAt: new Date('2023-01-15'),
          updatedAt: new Date(),
        },
        {
          childId: 'child-3',
          name: 'Yohannes Kebede',
          dob: new Date('2013-11-08'),
          schoolId: 'school-1',
          grade: 'Grade 7',
          photoUrl: undefined,
          guardianIds: ['parent-123'],
          routeId: 'route-1',
          studentCode: 'STU003',
          emergencyContact: {
            name: 'Kebede Abebe',
            phone: '+251911234567',
            relationship: 'Father',
          },
          createdAt: new Date('2023-01-15'),
          updatedAt: new Date(),
        },
      ];

      set({ children: mockChildren, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch children',
      });
    }
  },

  createChild: async (childData: ChildForm) => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // const response = await childService.createChild(childData);
      
      // Mock response for now
      const mockChild: Child = {
        childId: `child-${Date.now()}`,
        name: childData.name,
        dob: childData.dob,
        schoolId: childData.schoolId,
        grade: childData.grade,
        photoUrl: undefined,
        guardianIds: ['user-123'], // Get from auth state
        routeId: undefined,
        studentCode: `STU${Date.now()}`,
        emergencyContact: childData.emergencyContact,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      set({ 
        children: [...get().children, mockChild],
        isLoading: false 
      });

      return mockChild;
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to create child',
      });
      throw error;
    }
  },

  updateChild: async (childId: string, updates: Partial<Child>) => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // await childService.updateChild(childId, updates);
      
      // Update local state
      const { children } = get();
      const childIndex = children.findIndex(c => c.childId === childId);
      
      if (childIndex !== -1) {
        const updatedChildren = [...children];
        updatedChildren[childIndex] = {
          ...updatedChildren[childIndex],
          ...updates,
          updatedAt: new Date(),
        };
        
        set({ children: updatedChildren, isLoading: false });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to update child',
      });
      throw error;
    }
  },

  deleteChild: async (childId: string) => {
    try {
      set({ isLoading: true, error: null });
      
      // TODO: Implement actual API call
      // await childService.deleteChild(childId);
      
      // Update local state
      const { children } = get();
      const filteredChildren = children.filter(c => c.childId !== childId);
      
      set({ children: filteredChildren, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to delete child',
      });
      throw error;
    }
  },

  setSelectedChild: (child: Child | null) => {
    set({ selectedChild: child });
  },

  clearError: () => {
    set({ error: null });
  },
});

// Hook for easier access to child state
export const useChildStore = (state: any) => ({
  children: state.children,
  selectedChild: state.selectedChild,
  isLoading: state.isLoading,
  error: state.error,
  fetchChildren: state.fetchChildren,
  createChild: state.createChild,
  updateChild: state.updateChild,
  deleteChild: state.deleteChild,
  setSelectedChild: state.setSelectedChild,
  clearError: state.clearError,
});
