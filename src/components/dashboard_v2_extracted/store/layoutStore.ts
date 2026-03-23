import { create } from 'zustand';
import type { LayoutState, DropResult, LayoutItem } from '../types/layout';
import {
  COMPONENT_TYPES,
  DASHBOARD_GRID_ID,
  DASHBOARD_ROOT_ID,
  NEW_COMPONENTS_SOURCE_ID,
} from '../utils/constants';
import {
  newComponentFactory,
  recursivelyDeleteChildren,
  reorderItem,
  shouldWrapChildInRow,
} from './layoutHelpers';

interface LayoutStore {
  layout: LayoutState;
  handleComponentDrop: (dropResult: DropResult) => void;
  deleteComponent: (id: string, parentId: string) => void;
  updateComponentMeta: (id: string, meta: Record<string, any>) => void;
  setInitialLayout: (layout: LayoutState) => void;
}

const emptyLayout: LayoutState = {
  [DASHBOARD_ROOT_ID]: {
    type: COMPONENT_TYPES.DASHBOARD_ROOT,
    id: DASHBOARD_ROOT_ID,
    children: [DASHBOARD_GRID_ID],
    parents: [],
    meta: {},
  },
  [DASHBOARD_GRID_ID]: {
    type: COMPONENT_TYPES.DASHBOARD_GRID,
    id: DASHBOARD_GRID_ID,
    children: [],
    parents: [DASHBOARD_ROOT_ID],
    meta: {},
  },
};

export const useLayoutStore = create<LayoutStore>((set) => ({
  layout: emptyLayout,

  setInitialLayout: (layout) => set({ layout }),

  deleteComponent: (id, parentId) =>
    set((state) => {
      const nextLayout = { ...state.layout };

      // Deep clone parent to trigger re-render
      if (nextLayout[parentId]) {
        nextLayout[parentId] = {
          ...nextLayout[parentId],
          children: [...nextLayout[parentId].children],
        };
      }

      recursivelyDeleteChildren(id, parentId, nextLayout);

      // Clean up empty rows or columns
      const nextParent = nextLayout[parentId];
      if (
        nextParent &&
        (nextParent.type === COMPONENT_TYPES.ROW || nextParent.type === COMPONENT_TYPES.COLUMN) &&
        nextParent.children?.length === 0
      ) {
        // Find grandparent
        const grandparent = Object.values(nextLayout).find((c) =>
          c.children && c.children.includes(parentId)
        );
        if (grandparent) {
          recursivelyDeleteChildren(parentId, grandparent.id, nextLayout);
        }
      }

      return { layout: nextLayout };
    }),

  updateComponentMeta: (id, meta) =>
    set((state) => {
      if (!state.layout[id]) return state;
      return {
        layout: {
          ...state.layout,
          [id]: {
            ...state.layout[id],
            meta: {
              ...state.layout[id].meta,
              ...meta,
            },
          },
        },
      };
    }),

  handleComponentDrop: (dropResult) =>
    set((state) => {
      const { source, destination, dragging } = dropResult;
      if (!destination || !source || !dragging) return state;

      if (source.parentId === destination.id && source.index === destination.index) {
        return state; // ignorar click o movimiento nulo
      }

      const layout = { ...state.layout };

      let draggingId = dragging.id;

      // 1. Is it a new component from catalog?
      if (source.id === NEW_COMPONENTS_SOURCE_ID) {
        const newComponent = newComponentFactory(dragging.type as any, dragging.meta);
        layout[newComponent.id] = newComponent;
        draggingId = newComponent.id;

        // Simulate source mapping so reorderItem works
        layout[source.id] = layout[source.id] || { children: [] };
        layout[source.id].children.push(newComponent.id);
      }

      // 2. Wrap in row if dropping into GRID
      let finalDraggingId = draggingId;
      if (shouldWrapChildInRow(destination.type, layout[draggingId].type)) {
        const newRow = newComponentFactory(COMPONENT_TYPES.ROW);
        newRow.children = [draggingId];
        layout[newRow.id] = newRow;
        finalDraggingId = newRow.id;

        // Change the source list so reorder moves the new row instead of raw chart
        const parentId = source.parentId;
        if (parentId && layout[parentId]) {
          layout[parentId] = {
            ...layout[parentId],
            children: [...(layout[parentId].children || [])]
          };
          const parentChildren = layout[parentId].children;
          const idx = parentChildren.indexOf(draggingId);
          if (idx > -1) parentChildren[idx] = newRow.id;
        }

        // Fix for NEW component source wrap
        if (source.id === NEW_COMPONENTS_SOURCE_ID) {
          const srcChildren = layout[source.id].children;
          srcChildren[srcChildren.length - 1] = newRow.id;
        }
      }

      const nextLayout = reorderItem({
        entitiesMap: layout,
        source: { ...source, id: finalDraggingId },
        destination,
      });

      // Cleanup dummy source if used
      delete nextLayout[NEW_COMPONENTS_SOURCE_ID];

      // Auto-delete empty original containers if they were emptied by this move
      const oldParentId = source.parentId;
      if (oldParentId && nextLayout[oldParentId]) {
        const oldParent = nextLayout[oldParentId];
        if (
          (oldParent.type === COMPONENT_TYPES.ROW || oldParent.type === COMPONENT_TYPES.COLUMN) &&
          oldParent.children?.length === 0
        ) {
          const grandparent = Object.values(nextLayout).find((c) =>
            c.children && c.children.includes(oldParentId)
          );
          if (grandparent) {
            recursivelyDeleteChildren(oldParentId, grandparent.id, nextLayout);
          }
        }
      }

      return { layout: nextLayout };
    }),
}));
