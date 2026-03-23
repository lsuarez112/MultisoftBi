export {
  addChildNode,
  canAcceptChild,
  createNode,
  deleteNode,
  getNodeDepth,
  getParentId,
  isValidChildByDepth,
  moveNodeWithRules as moveItemInLayout,
  shouldWrapChildInRow,
} from './core';

import type { LayoutTreeState, ResizePayload } from './types';
import { resizeNode } from './core';

export function resizeItemInLayout(
  state: LayoutTreeState,
  payload: ResizePayload,
  maxColumns: number,
  maxItemHeight: number,
) {
  return resizeNode(
    state,
    payload.nodeId,
    payload.width,
    payload.height,
    maxColumns,
    maxItemHeight,
  );
}
