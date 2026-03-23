import { useMemo, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { LayoutNodeType, LayoutTreeState } from './types';
import {
  addChildNode,
  deleteNode,
  moveItemInLayout,
  resizeItemInLayout,
} from './utils';

export type DashboardLayoutApi = {
  state: LayoutTreeState;
  setState: Dispatch<SetStateAction<LayoutTreeState>>;
  addNode: (
    parentId: string,
    type: LayoutNodeType,
    title: string,
    nodeId?: string,
  ) => void;
  moveNode: (
    nodeId: string,
    sourceParentId: string,
    destinationParentId: string,
    destinationIndex: number,
  ) => void;
  resizeNode: (nodeId: string, width: number, height: number) => void;
  removeNode: (nodeId: string) => void;
};

export default function useDashboardLayout(
  initialState: LayoutTreeState,
  options?: { maxColumns?: number; maxItemHeight?: number },
): DashboardLayoutApi {
  const [state, setState] = useState<LayoutTreeState>(initialState);
  const maxColumns = options?.maxColumns ?? 12;
  const maxItemHeight = options?.maxItemHeight ?? 6;

  return useMemo(
    () => ({
      state,
      setState,
      addNode(parentId, type, title, nodeId) {
        const id = nodeId || `${type.toLowerCase()}_${Date.now()}`;
        setState(prev => addChildNode(prev, parentId, id, type, title));
      },
      moveNode(nodeId, sourceParentId, destinationParentId, destinationIndex) {
        setState(prev =>
          moveItemInLayout(prev, {
            nodeId,
            sourceParentId,
            destinationParentId,
            destinationIndex,
          }),
        );
      },
      resizeNode(nodeId, width, height) {
        setState(prev =>
          resizeItemInLayout(
            prev,
            { nodeId, width, height },
            maxColumns,
            maxItemHeight,
          ),
        );
      },
      removeNode(nodeId) {
        setState(prev => deleteNode(prev, nodeId));
      },
    }),
    [maxColumns, maxItemHeight, state],
  );
}
