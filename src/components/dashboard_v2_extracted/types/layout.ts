import type { ComponentType } from '../utils/constants';

export interface ComponentMeta {
  width?: number; // For Columns (1-12)
  background?: string;
  chartId?: string | number;
  text?: string;
  tabTitle?: string;
  [key: string]: any;
}

export interface LayoutItem {
  id: string;
  type: ComponentType;
  children: string[];
  parents: string[];
  meta: ComponentMeta;
}

export interface LayoutState {
  [id: string]: LayoutItem;
}

// Drag and Drop payload types
export interface DragItem {
  id: string;
  type: ComponentType;
  meta?: ComponentMeta;
  index: number;
  parentId: string;
  parentType: ComponentType;
}

export interface DropResult {
  source: DragItem;
  destination?: {
    id: string;
    type: ComponentType;
    index: number;
  };
  dragging: DragItem;
}
