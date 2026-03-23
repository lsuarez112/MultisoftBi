import type { LayoutState, LayoutItem, DropResult } from '../types/layout';
import { type ComponentType, COMPONENT_TYPES, type NEW_COMPONENTS_SOURCE_ID } from '../utils/constants';

let componentIdCounter = 1;
export const generateId = (type: string) => `${type}-${Date.now()}-${componentIdCounter++}`;

export function newComponentFactory(type: ComponentType, meta = {}): LayoutItem {
  return {
    id: generateId(type),
    type,
    children: [],
    parents: [],
    meta: {
      ...meta,
      ...(type === COMPONENT_TYPES.COLUMN ? { width: 3 } : {})
    },
  };
}

export function recursivelyDeleteChildren(
  componentId: string,
  componentParentId: string,
  nextComponents: LayoutState
) {
  const component = nextComponents[componentId];
  if (component) {
    delete nextComponents[componentId];

    const children = component.children || [];
    children.forEach(childId => {
      recursivelyDeleteChildren(childId, componentId, nextComponents);
    });

    const parent = nextComponents[componentParentId];
    if (parent && Array.isArray(parent.children)) {
      const componentIndex = parent.children.indexOf(componentId);
      if (componentIndex > -1) {
        parent.children.splice(componentIndex, 1);
      }
    }
  }
}

export function reorderItem({
  entitiesMap,
  source,
  destination,
}: {
  entitiesMap: LayoutState;
  source: DropResult['source'];
  destination: DropResult['destination'];
}) {
  if (!destination) return entitiesMap;

  const nextEntities = { ...entitiesMap };
  const draggbleId = source.id;

  // Clone source parent
  nextEntities[source.parentId] = {
    ...nextEntities[source.parentId],
    children: [...(nextEntities[source.parentId].children || [])],
  };

  // Remove from source
  const sourceIndex = nextEntities[source.parentId].children.indexOf(draggbleId);
  if (sourceIndex > -1) {
    nextEntities[source.parentId].children.splice(sourceIndex, 1);
  }

  // Clone destination parent
  if (source.parentId !== destination.id) {
    nextEntities[destination.id] = {
      ...nextEntities[destination.id],
      children: [...(nextEntities[destination.id].children || [])],
    };
  }

  // Insert to destination
  const destChildren = nextEntities[destination.id].children;
  destChildren.splice(destination.index, 0, draggbleId);

  return nextEntities;
}

export function shouldWrapChildInRow(parentType: string, childType: string) {
  // If dropping into a GRID or a TAB, and the child is not a ROW or TAB, wrap in ROW
  // Actually, standard Superset logic: dropping charts into GRID wraps them in ROW.
  if (
    (parentType === COMPONENT_TYPES.DASHBOARD_GRID || parentType === COMPONENT_TYPES.TAB) &&
    childType !== COMPONENT_TYPES.ROW &&
    childType !== COMPONENT_TYPES.TABS &&
    childType !== COMPONENT_TYPES.TAB
  ) {
    return true;
  }
  return false;
}
