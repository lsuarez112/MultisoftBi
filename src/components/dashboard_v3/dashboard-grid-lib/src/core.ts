import { LayoutNode, LayoutNodeType, LayoutTreeState, MovePayload } from './types';

const ROOT_DEPTH = 0;

const parentMaxDepthLookup: Record<
  LayoutNodeType,
  Partial<Record<LayoutNodeType, number>>
> = {
  ROOT: { GRID: ROOT_DEPTH, TABS: ROOT_DEPTH },
  GRID: {
    CHART: ROOT_DEPTH + 1,
    MARKDOWN: ROOT_DEPTH + 1,
    COLUMN: ROOT_DEPTH + 1,
    DIVIDER: ROOT_DEPTH + 1,
    HEADER: ROOT_DEPTH + 1,
    ROW: ROOT_DEPTH + 1,
    TABS: ROOT_DEPTH + 1,
  },
  ROW: {
    CHART: ROOT_DEPTH + 4,
    MARKDOWN: ROOT_DEPTH + 4,
    COLUMN: ROOT_DEPTH + 4,
  },
  TABS: { TAB: ROOT_DEPTH + 3 },
  TAB: {
    CHART: ROOT_DEPTH + 5,
    MARKDOWN: ROOT_DEPTH + 5,
    COLUMN: ROOT_DEPTH + 3,
    DIVIDER: ROOT_DEPTH + 5,
    HEADER: ROOT_DEPTH + 5,
    ROW: ROOT_DEPTH + 3,
    TABS: ROOT_DEPTH + 3,
  },
  COLUMN: {
    CHART: ROOT_DEPTH + 5,
    HEADER: ROOT_DEPTH + 5,
    MARKDOWN: ROOT_DEPTH + 5,
    ROW: ROOT_DEPTH + 3,
    DIVIDER: ROOT_DEPTH + 3,
    TABS: ROOT_DEPTH + 3,
  },
  CHART: {},
  MARKDOWN: {},
  HEADER: {},
  DIVIDER: {},
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function removeFromArray(arr: string[], value: string) {
  return arr.filter(itemId => itemId !== value);
}

function getWidth(node: LayoutNode | undefined) {
  if (!node) return 0;
  if (typeof node.width === 'number') return node.width;
  if (node.type === 'ROW' || node.type === 'COLUMN' || node.type === 'TAB') return 12;
  return 3;
}

export function getParentId(state: LayoutTreeState, nodeId: string): string | null {
  for (const node of Object.values(state.nodes)) {
    if (node.children.includes(nodeId)) return node.id;
  }
  return null;
}

export function getNodeDepth(state: LayoutTreeState, nodeId: string): number {
  if (nodeId === state.rootId) return ROOT_DEPTH;
  const parentId = getParentId(state, nodeId);
  if (!parentId) return ROOT_DEPTH;
  const parent = state.nodes[parentId];
  const node = state.nodes[nodeId];
  if (!parent || !node) return ROOT_DEPTH;
  const parentDepth = getNodeDepth(state, parentId);
  if (parent.type === 'TABS' || parent.type === 'TAB') return parentDepth;
  return parentDepth + 1;
}

function isAncestor(
  state: LayoutTreeState,
  ancestorId: string,
  descendantId: string,
): boolean {
  if (ancestorId === descendantId) return true;
  const ancestor = state.nodes[ancestorId];
  if (!ancestor) return false;
  for (const childId of ancestor.children) {
    if (isAncestor(state, childId, descendantId)) return true;
  }
  return false;
}

export function isValidChildByDepth(
  parentType: LayoutNodeType,
  childType: LayoutNodeType,
  parentDepth: number,
): boolean {
  const maxParentDepth = parentMaxDepthLookup[parentType]?.[childType];
  return typeof maxParentDepth === 'number' && parentDepth <= maxParentDepth;
}

export function shouldWrapChildInRow(
  parentType: LayoutNodeType,
  childType: LayoutNodeType,
): boolean {
  const wrapLookup: Partial<Record<LayoutNodeType, LayoutNodeType[]>> = {
    GRID: ['CHART', 'COLUMN', 'MARKDOWN'],
    TAB: ['CHART', 'COLUMN', 'MARKDOWN'],
  };
  return (wrapLookup[parentType] || []).includes(childType);
}

export function canAcceptChild(
  state: LayoutTreeState,
  parentId: string,
  childId: string,
): boolean {
  const parent = state.nodes[parentId];
  const child = state.nodes[childId];
  if (!parent || !child) return false;
  if (isAncestor(state, childId, parentId)) return false;
  const depth = getNodeDepth(state, parentId);
  return isValidChildByDepth(parent.type, child.type, depth);
}

function overflowsRow(
  state: LayoutTreeState,
  rowId: string,
  childId: string,
  sourceParentId?: string,
): boolean {
  const row = state.nodes[rowId];
  const child = state.nodes[childId];
  if (!row || !child || row.type !== 'ROW') return false;
  const rowCapacity = getWidth(row) || 12;
  const occupied = row.children
    .filter(id => !(sourceParentId === rowId && id === childId))
    .reduce((acc, id) => acc + getWidth(state.nodes[id]), 0);
  return occupied + getWidth(child) > rowCapacity;
}

export function createNode(
  id: string,
  type: LayoutNodeType,
  title: string,
  width = 3,
  height = 2,
  meta: Record<string, unknown> = {},
): LayoutNode {
  return {
    id,
    type,
    title,
    children: [],
    width,
    height,
    content: `${type} dummy`,
    meta,
  };
}

export function moveNodeWithRules(
  state: LayoutTreeState,
  payload: MovePayload,
): LayoutTreeState {
  const { nodeId, sourceParentId, destinationParentId, destinationIndex } = payload;
  const sourceParent = state.nodes[sourceParentId];
  const destinationParent = state.nodes[destinationParentId];
  const movingNode = state.nodes[nodeId];
  if (!sourceParent || !destinationParent || !movingNode) return state;

  let effectiveDestinationParentId = destinationParentId;
  let effectiveDestinationIndex = destinationIndex;
  let nextState = state;

  // Match Superset behavior: if dropping chart/column/markdown into GRID/TAB, wrap into ROW.
  if (shouldWrapChildInRow(destinationParent.type, movingNode.type)) {
    const rowId = `row_wrap_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const rowNode = createNode(rowId, 'ROW', 'Wrapped Row', 12, movingNode.height || 2);
    rowNode.children = [];
    nextState = {
      ...state,
      nodes: {
        ...state.nodes,
        [rowId]: rowNode,
      },
    };
    effectiveDestinationParentId = rowId;
    effectiveDestinationIndex = 0;

    // Insert wrapper row in original destination parent.
    const parentCopy = {
      ...destinationParent,
      children: [...destinationParent.children],
    };
    parentCopy.children.splice(
      clamp(destinationIndex, 0, parentCopy.children.length),
      0,
      rowId,
    );
    nextState = {
      ...nextState,
      nodes: {
        ...nextState.nodes,
        [destinationParentId]: parentCopy,
      },
    };
  }

  if (!canAcceptChild(nextState, effectiveDestinationParentId, nodeId)) return state;
  if (
    overflowsRow(
      nextState,
      effectiveDestinationParentId,
      nodeId,
      sourceParentId,
    )
  ) {
    return state;
  }

  const nextNodes = { ...nextState.nodes };
  const nextSource = { ...nextNodes[sourceParentId], children: [...nextNodes[sourceParentId].children] };
  const nextDestination = {
    ...nextNodes[effectiveDestinationParentId],
    children: [...nextNodes[effectiveDestinationParentId].children],
  };

  nextSource.children = removeFromArray(nextSource.children, nodeId);
  const sameParent = sourceParentId === effectiveDestinationParentId;
  const currentIndex = nextDestination.children.indexOf(nodeId);
  if (currentIndex >= 0) nextDestination.children.splice(currentIndex, 1);

  const nextIndex =
    sameParent && currentIndex >= 0 && currentIndex < effectiveDestinationIndex
      ? effectiveDestinationIndex - 1
      : effectiveDestinationIndex;

  nextDestination.children.splice(
    clamp(nextIndex, 0, nextDestination.children.length),
    0,
    nodeId,
  );

  nextNodes[sourceParentId] = nextSource;
  nextNodes[effectiveDestinationParentId] = nextDestination;
  return { ...nextState, nodes: nextNodes };
}

export function resizeNode(
  state: LayoutTreeState,
  nodeId: string,
  width: number,
  height: number,
  maxColumns: number,
  maxItemHeight: number,
): LayoutTreeState {
  const node = state.nodes[nodeId];
  if (!node) return state;
  if (!['CHART', 'MARKDOWN', 'COLUMN'].includes(node.type)) return state;
  let maxWidthAllowed = maxColumns;
  const parentId = getParentId(state, nodeId);
  const parent = parentId ? state.nodes[parentId] : null;
  if (parent && parent.type === 'ROW') {
    const parentCapacity = getWidth(parent) || 12;
    const siblingsOccupied = parent.children
      .filter(id => id !== nodeId)
      .reduce((acc, id) => acc + getWidth(state.nodes[id]), 0);
    maxWidthAllowed = Math.max(1, Math.min(maxColumns, parentCapacity - siblingsOccupied));
  }
  return {
    ...state,
    nodes: {
      ...state.nodes,
      [nodeId]: {
        ...node,
        width: clamp(width, 1, maxWidthAllowed),
        height: clamp(height, 1, maxItemHeight),
      },
    },
  };
}

export function addChildNode(
  state: LayoutTreeState,
  parentId: string,
  nodeId: string,
  type: LayoutNodeType,
  title: string,
  meta?: Record<string, unknown>
): LayoutTreeState {
  const parent = state.nodes[parentId];
  if (!parent) return state;
  const node = createNode(nodeId, type, title, 3, 2, meta);
  const temp = { ...state, nodes: { ...state.nodes, [nodeId]: node } };
  if (!canAcceptChild(temp, parentId, nodeId)) return state;
  return {
    ...temp,
    nodes: {
      ...temp.nodes,
      [parentId]: {
        ...parent,
        children: [...parent.children, nodeId],
      },
    },
  };
}

export function deleteNode(state: LayoutTreeState, nodeId: string): LayoutTreeState {
  if (nodeId === state.rootId || !state.nodes[nodeId]) return state;
  const parentId = getParentId(state, nodeId);
  const node = state.nodes[nodeId];
  if (!parentId || !node) return state;

  const idsToDelete = new Set<string>();
  const walk = (id: string) => {
    idsToDelete.add(id);
    const n = state.nodes[id];
    if (!n) return;
    n.children.forEach(walk);
  };
  walk(nodeId);

  const nextNodes: LayoutTreeState['nodes'] = {};
  Object.entries(state.nodes).forEach(([id, n]) => {
    if (!idsToDelete.has(id)) nextNodes[id] = { ...n };
  });
  nextNodes[parentId] = {
    ...nextNodes[parentId],
    children: removeFromArray(nextNodes[parentId].children, nodeId),
  };
  return { ...state, nodes: nextNodes };
}
