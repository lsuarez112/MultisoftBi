import { create } from 'zustand';
import type { LayoutTreeState } from '@/components/dashboard_v3/dashboard-grid-lib/src/types';

// Estado inicial vacío del árbol
const initialTreeState: LayoutTreeState = {
  rootId: 'root',
  nodes: {
    root: {
      id: 'root',
      type: 'GRID',
      title: 'Dashboard Root',
      children: [],
    },
  },
};

interface DashboardV3State {
  // Datos principales del Grid Tree
  layoutTree: LayoutTreeState;
  
  // Estado de UI
  isEditMode: boolean;
  setEditMode: (value: boolean) => void;

  // Acciones sobre el árbol
  setLayoutTree: (newTree: LayoutTreeState) => void;
  clearDashboard: () => void;
  
  // Persistencia
  getPayloadForSave: () => { layoutTree: LayoutTreeState };
  setDashboardData: (data: { layoutTree: LayoutTreeState }) => void;
  saveDashboard: (dashboardId: string) => Promise<void>;
}

export const useDashboardStoreV3 = create<DashboardV3State>((set, get) => ({
  layoutTree: initialTreeState,
  isEditMode: false,

  setEditMode: (value: boolean) => set({ isEditMode: value }),

  setLayoutTree: (newTree: LayoutTreeState) => set({ layoutTree: newTree }),

  clearDashboard: () => set({ layoutTree: initialTreeState }),

  getPayloadForSave: () => {
    const { layoutTree } = get();
    return { layoutTree };
  },

  setDashboardData: (data) => {
    const nextTree = data.layoutTree ?? initialTreeState;
    
    // Fallback if the saved layout has a root node of type 'ROOT' instead of 'GRID'
    if (nextTree?.nodes && nextTree.rootId && nextTree.nodes[nextTree.rootId]?.type === 'ROOT') {
      nextTree.nodes[nextTree.rootId].type = 'GRID';
    }
    
    set({ layoutTree: nextTree });
  },

  saveDashboard: async (dashboardId: string) => {
    const payload = get().getPayloadForSave();
    const { saveDashboard } = await import('@/lib/api/dashboard');
    // Save to API
    await saveDashboard(dashboardId, payload as any);
  },
}));
