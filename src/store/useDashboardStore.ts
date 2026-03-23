import { create } from 'zustand';
import type { LayoutItem } from 'react-grid-layout';
import { v4 as uuidv4 } from 'uuid';

type GridItem = LayoutItem & { i: string };
type DroppingItem = LayoutItem & { i: '__dropping-elem__' };

function uniqueLayoutById(layout: GridItem[]): GridItem[] {
  const map = new Map<string, GridItem>()
  for (const item of layout) {
    map.set(item.i, item)
  }
  return Array.from(map.values())
}

interface WidgetConfig {
  id: string;
  type: 'CHART' | 'CONTAINER';
  parentId: string | null; // null = raíz de la grid
  childrenNodes?: any; 
  key?: string;
  title?: string;
}

interface DashboardState {
  // Datos principales
  layouts: { default: GridItem[] };
  containerLayouts: Record<string, GridItem[]>;
  widgetsConfig: Record<string, WidgetConfig>;
  containerChildren: Record<string, string[]>; // { containerId: [childIds] }
  
  // Estado de UI
  isEditMode: boolean;
  setEditMode: (value: boolean) => void;

  // Para saber si el drag viene desde el catálogo (evita sobrescribir el placeholder interno de RGL)
  isCatalogDragging: boolean;
  setCatalogDragging: (value: boolean) => void;

  droppingItem: DroppingItem;
  setDroppingItemSize: (w: number, h: number) => void;

  // Acciones
  setLayouts: (layouts: { default: GridItem[] }) => void;
  setContainerLayout: (containerId: string, layout: GridItem[]) => void;
  ensureContainerLayout: (containerId: string, initialLayout: GridItem[]) => void;
  clearDashboard: () => void;
  getPayloadForSave: () => { grid: unknown[]; hierarchy: Record<string, string[]> };
  setDashboardData: (data: {
    layouts: { default: GridItem[] };
    widgetsConfig?: Record<string, WidgetConfig>;
    nestedWidgetsConfig?: Record<string, WidgetConfig>;
    containerChildren?: Record<string, string[]>;
    containerLayouts?: Record<string, GridItem[]>;
  }) => void;
  
  // Manejo de Drop desde el Catálogo
  onWidgetDrop: (
    layout: GridItem[],
    item: GridItem,
    widgetKind: 'CHART' | 'CONTAINER',
    widgetKey?: string
  ) => void;
  
  // Lógica de Contenedores
  moveWidgetToContainer: (widgetId: string, containerId: string) => void;
  removeWidgetFromContainer: (widgetId: string, newX: number, newY: number) => void;
  addWidgetToContainerLayout: (
    containerId: string,
    widgetKind: 'CHART' | 'CONTAINER',
    widgetKey?: string,
    item?: Partial<GridItem>
  ) => void;
  moveContainerWidgetToMain: (containerId: string, widgetId: string) => void;
  
  // Persistencia (payload se envía vía API desde la vista con useMutation)
  saveDashboard: (dashboardId: string) => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  // Layout inicial vacío: cuando carguemos el dashboard desde el backend,
  // se reemplazará con `setDashboardData`.
  layouts: { default: [] },
  containerLayouts: {},
  widgetsConfig: {},
  containerChildren: {},
  isEditMode: false,

  isCatalogDragging: false,

  setEditMode: (value) => set({ isEditMode: value }),

  setCatalogDragging: (value) => set({ isCatalogDragging: value }),

  droppingItem: { i: '__dropping-elem__', x: 0, y: 0, w: 2, h: 2 },
  setDroppingItemSize: (w, h) => set({ droppingItem: { i: '__dropping-elem__', x: 0, y: 0, w, h } }),

  setLayouts: (layouts) => set({ layouts: { default: uniqueLayoutById(layouts.default) } }),
  setContainerLayout: (containerId, layout) =>
    set((state) => ({
      containerLayouts: { ...state.containerLayouts, [containerId]: uniqueLayoutById(layout) },
    })),
  ensureContainerLayout: (containerId, initialLayout) =>
    set((state) => {
      if (state.containerLayouts[containerId]) return state;
      return {
        containerLayouts: { ...state.containerLayouts, [containerId]: initialLayout },
      };
    }),

  clearDashboard: () =>
    set({
      layouts: { default: [] },
      containerLayouts: {},
      widgetsConfig: {},
      containerChildren: {},
    }),

  getPayloadForSave: () => {
    const { layouts, widgetsConfig, containerChildren } = get();
    return {
      grid: layouts.default.map((l) => ({ ...l, ...widgetsConfig[l.i] })),
      hierarchy: containerChildren,
    };
  },

  setDashboardData: (data) => {
    set({
      layouts: { default: uniqueLayoutById(data.layouts.default) },
      containerLayouts: data.containerLayouts ?? {},
      widgetsConfig: {
        ...(data.widgetsConfig ?? {}),
        ...(data.nestedWidgetsConfig ?? {}),
      },
      containerChildren: data.containerChildren ?? {},
    })
  },

  onWidgetDrop: (layout, item, widgetKind, widgetKey) => {
    const newId = uuidv4();
    const isContainer = widgetKind === 'CONTAINER';
    console.log('[useDashboardStore] onWidgetDrop', { widgetKind, widgetKey, item, newId })
    
    // 1. Creamos la configuración del widget
    const newConfig: WidgetConfig = {
      id: newId,
      type: isContainer ? 'CONTAINER' : 'CHART',
      parentId: null,
      key: widgetKey,
    };

    // 2. Ajustamos el item de RGL con el nuevo ID
    const newItem = { ...item, i: newId };
    const hasPlaceholder = layout.some((l) => l.i === '__dropping-elem__');
    const newLayout = hasPlaceholder
      ? layout.map((l) => (l.i === '__dropping-elem__' ? newItem : l))
      : [...layout, newItem];

    set((state) => ({
      layouts: { default: uniqueLayoutById(newLayout) },
      widgetsConfig: { ...state.widgetsConfig, [newId]: newConfig },
      containerChildren: isContainer ? { ...state.containerChildren, [newId]: [] } : state.containerChildren
    }));
  },

  moveWidgetToContainer: (widgetId, containerId) => {
    set((state) => {
      // 1. Quitar de la grid principal (RGL)
      const newMainLayout = state.layouts.default.filter(l => l.i !== widgetId);
      
      // 2. Agregar a la lista del contenedor
      const currentChildren = state.containerChildren[containerId] || [];
      
      return {
        layouts: { default: newMainLayout },
        containerChildren: {
          ...state.containerChildren,
          [containerId]: [...currentChildren, widgetId]
        },
        widgetsConfig: {
          ...state.widgetsConfig,
          [widgetId]: { ...state.widgetsConfig[widgetId], parentId: containerId }
        }
      };
    });
  },

  removeWidgetFromContainer: (widgetId, newX, newY) => {
    set((state) => {
      const parentId = state.widgetsConfig[widgetId]?.parentId;
      if (!parentId) return state;

      // 1. Quitar del contenedor
      const newChildren = state.containerChildren[parentId].filter(id => id !== widgetId);
      
      // 2. Volver a insertar en la grid principal
      const newLayoutItem: GridItem = { i: widgetId, x: newX, y: newY, w: 4, h: 4 };

      return {
        containerChildren: { ...state.containerChildren, [parentId]: newChildren },
        layouts: { default: uniqueLayoutById([...state.layouts.default, newLayoutItem]) },
        widgetsConfig: {
          ...state.widgetsConfig,
          [widgetId]: { ...state.widgetsConfig[widgetId], parentId: null }
        }
      };
    });
  },

  addWidgetToContainerLayout: (containerId, widgetKind, widgetKey, item) => {
    if (widgetKind !== 'CHART') return;

    const newId = uuidv4();
    const newItem: GridItem = {
      i: newId,
      x: item?.x ?? 0,
      y: item?.y ?? Infinity,
      w: item?.w ?? 3,
      h: item?.h ?? 4,
    };

    set((state) => ({
      containerLayouts: {
        ...state.containerLayouts,
        [containerId]: uniqueLayoutById([...(state.containerLayouts[containerId] ?? []), newItem]),
      },
      widgetsConfig: {
        ...state.widgetsConfig,
        [newId]: {
          id: newId,
          type: 'CHART',
          parentId: containerId,
          key: widgetKey ?? 'bar',
        },
      },
      containerChildren: {
        ...state.containerChildren,
        [containerId]: [...(state.containerChildren[containerId] ?? []), newId],
      },
    }));
  },

  moveContainerWidgetToMain: (containerId, widgetId) => {
    set((state) => {
      const containerLayout = state.containerLayouts[containerId] ?? [];
      const movingItem = containerLayout.find((l) => l.i === widgetId);
      if (!movingItem) return state;

      return {
        containerLayouts: {
          ...state.containerLayouts,
          [containerId]: containerLayout.filter((l) => l.i !== widgetId),
        },
        layouts: {
          default: uniqueLayoutById([...state.layouts.default, { ...movingItem, x: movingItem.x ?? 0, y: Infinity }]),
        },
        widgetsConfig: {
          ...state.widgetsConfig,
          [widgetId]: {
            ...(state.widgetsConfig[widgetId] ?? {
              id: widgetId,
              type: 'CHART',
              key: 'bar',
            }),
            parentId: null,
          },
        },
        containerChildren: {
          ...state.containerChildren,
          [containerId]: (state.containerChildren[containerId] ?? []).filter((id) => id !== widgetId),
        },
      };
    });
  },

  saveDashboard: async (dashboardId: string) => {
    const payload = get().getPayloadForSave();
    const { saveDashboard } = await import('@/lib/api/dashboard');
    await saveDashboard(dashboardId, payload);
  },
}));