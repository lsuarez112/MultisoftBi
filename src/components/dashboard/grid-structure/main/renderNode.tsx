/**
 * Motor de renderizado por tipo de nodo. Independiente de main-grid; permite
 * contenedores anidados (column -> widget, tabs -> column -> widget, etc.) de forma recursiva.
 *
 * Usa GridContext para obtener mainGridWidth, nodeProps y setNodeProps, y envuelve cada nodo
 * en ResizableNode segun el eje derivado de la orientacion del padre.
 */

import React, { Fragment } from 'react'
import { Row, Column, EmptyItemSlot } from '@/components/dashboard/grid-structure/design'
import { widthPercentToPx, widthPxToPercent, MIN_NODE_WIDTH_PX, MIN_NODE_HEIGHT_PX } from '@/components/dashboard/grid-structure/config'
import { Item } from '@/components/dashboard/grid-structure/widgets'
import { useGridContext } from './GridContext'
import { ResizableNode } from './ResizableNode'
import type { NumberSize } from 're-resizable'
import type { GridNodeProps } from '@/store/useGridStore'

export type GridNodeKind = 'widget' | 'column' | 'row'

export function resolveKind(
  id: string,
  items: Record<string, string[]>,
  gridNodeProps?: Record<string, GridNodeProps>
): GridNodeKind {
  if (gridNodeProps?.[id]?.type === 'row') return 'row'
  if (Object.prototype.hasOwnProperty.call(items, id)) return 'column'
  return 'widget'
}

export interface RenderNodeOptions {
  id: string
  containerId: string
  index: number
  items: Record<string, string[]>
  orientation: 'row' | 'column'
}

function RenderNodeInner({ id, containerId, index, items, orientation }: RenderNodeOptions) {
  const { mainGridWidth, gridNodeProps, setNodeProps, isEditMode = false } = useGridContext()
  const kind = resolveKind(id, items, gridNodeProps)

  const effectiveAxis = orientation === 'row' ? 'x' as const : 'y' as const
  const nodeProps = gridNodeProps[id]

  const handleNodeResizeStop = (nodeId: string, delta: NumberSize) => {
    if (orientation === 'row') {
      const defaultWidthPercent = kind === 'column' ? 100 : 50
      const currentPx = widthPercentToPx(nodeProps?.widthPercent ?? defaultWidthPercent, mainGridWidth)
      const percent = widthPxToPercent(currentPx + delta.width, mainGridWidth)
      setNodeProps(nodeId, { widthPercent: Math.max(1, percent) })
    } else {
      const currentPx = nodeProps?.heightPx ?? 80
      setNodeProps(nodeId, { heightPx: Math.max(MIN_NODE_HEIGHT_PX, currentPx + delta.height) })
    }
  }

  const widthPx = orientation === 'row'
    ? widthPercentToPx(nodeProps?.widthPercent ?? 50, mainGridWidth)
    : undefined
  /** Columnas sin widthPercent guardado ocupan 100% del ancho del padre. */
  const columnWidthPx = kind === 'column' && orientation === 'row'
    ? widthPercentToPx(nodeProps?.widthPercent ?? 100, mainGridWidth)
    : widthPx
  const heightPx = orientation === 'column'
    ? (nodeProps?.heightPx ?? 80)
    : undefined

  const byKind: Record<GridNodeKind, () => React.ReactNode> = {
    row: () => {
      const rowChildIds = items[id] ?? []
      return (
        <Row
          id={id}
          children={rowChildIds.map((itemId, itemIndex) => ({
            id: itemId,
            node: renderNode({
              id: itemId,
              containerId: id,
              index: itemIndex,
              items,
              orientation: 'row',
            }),
          }))}
          index={0}
          totalRows={1}
          isEditMode={isEditMode}
        />
      )
    },
    widget: () => (
      <ResizableNode
        id={id}
        axis={effectiveAxis}
        widthPx={widthPx}
        heightPx={heightPx}
        minWidth={MIN_NODE_WIDTH_PX}
        minHeight={MIN_NODE_HEIGHT_PX}
        onResizeStop={handleNodeResizeStop}
      >
        <Item id={id} index={index} fatherContainer={containerId} />
      </ResizableNode>
    ),
    column: () => {
      const childIds = items[id] ?? []
      const isEmpty = childIds.length === 0
      return (
        <Column
          id={id}
          widthPx={columnWidthPx}
          minWidth={MIN_NODE_WIDTH_PX * 2}
          onResizeStop={handleNodeResizeStop}
          bounds="parent"
          isEditMode={isEditMode}
        >
          {childIds.flatMap((childId, childIndex) => [
            <EmptyItemSlot
              key={`slot-${id}-${childIndex}`}
              containerId={id}
              slotIndex={childIndex}
              orientation="column"
            />,
            <RenderNodeInner
              key={childId}
              id={childId}
              containerId={id}
              index={childIndex}
              items={items}
              orientation="column"
            />,
          ])}
          <EmptyItemSlot
            key={`slot-${id}-${childIds.length}`}
            containerId={id}
            slotIndex={childIds.length}
            orientation="column"
            fillContainer={isEmpty}
          />
        </Column>
      )
    },
  }

  return <Fragment key={id}>{byKind[kind]()}</Fragment>
}

export function renderNode(opts: RenderNodeOptions): React.ReactNode {
  return <RenderNodeInner key={opts.id} {...opts} />
}
