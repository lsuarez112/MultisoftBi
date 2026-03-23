export type LayoutNodeType =
  | 'ROOT'
  | 'GRID'
  | 'ROW'
  | 'COLUMN'
  | 'TABS'
  | 'TAB'
  | 'CHART'
  | 'MARKDOWN'
  | 'HEADER'
  | 'DIVIDER';

export type LayoutNode = {
  id: string;
  type: LayoutNodeType;
  title: string;
  children: string[];
  width?: number;
  height?: number;
  content?: string;
  meta?: Record<string, unknown>;
};

export type LayoutTreeState = {
  rootId: string;
  nodes: Record<string, LayoutNode>;
};

export type MovePayload = {
  nodeId: string;
  sourceParentId: string;
  destinationParentId: string;
  destinationIndex: number;
};

export type ResizePayload = {
  nodeId: string;
  width: number;
  height: number;
};

export type DashboardGridKitProps = {
  value: LayoutTreeState;
  onChange: (next: LayoutTreeState) => void;
  onDropNewItem?: (parentId: string, index: number, payload: any) => void;
  renderNodeContent?: (node: LayoutNode) => React.ReactNode;
  columns?: number;
  columnWidth?: number;
  rowHeightUnit?: number;
  gap?: number;
  maxItemHeight?: number;
};
