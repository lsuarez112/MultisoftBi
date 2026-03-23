/**
 * Main Grid – Contenido de la grilla (GridContent).
 *
 * La grilla raíz no es droppable: cuando está vacía un EmptyItemSlot con slotKind="row"
 * y fillContainer recibe el drop (row-slot-0). El DragDropProvider lo monta quien use la grilla (p. ej. Dashboard).
 */

import React, { useRef } from 'react'
import { cn } from '@/lib/utils'
import { Row, EmptyItemSlot } from '@/components/dashboard/grid-structure/design'
import { DEFAULT_ROW_HEIGHT_PX } from '@/components/dashboard/grid-structure/config'
import type { GridNodeProps, GridStructure } from '@/store/useGridStore'
import { renderNode } from './renderNode'
import { useMainGridWidth } from './useMainGridWidth'
import { GridContextProvider } from './GridContext'
import { ResizablePanelGroup, ResizablePanel } from '@/components/ui/resizable'

export interface GridContentProps {
  /** Estructura de la grilla: orden de filas raíz + ítems por contenedor. */
  gridStructure: GridStructure
  gridNodeProps: Record<string, GridNodeProps>
  setNodeProps: (id: string, props: Partial<GridNodeProps>) => void
  /** Si true, se muestran los slots EmptyItemSlot para drag & drop. */
  isEditMode?: boolean
  className?: string
  minHeight?: string | number
}

/**
 * Contenido de la grilla (raíz no droppable; los drops los reciben EmptyItemSlot).
 * Mide su ancho y provee GridContext a renderNode/ResizableNode.
 */
export function GridContent({
  gridStructure,
  gridNodeProps,
  setNodeProps,
  className,
  minHeight,
  isEditMode = false,
}: GridContentProps) {
  const { orderedRowIds, items } = gridStructure
  const minHeightStyle =
    typeof minHeight === 'number' ? `${minHeight}px` : minHeight

  const { ref: gridRef, width: mainGridWidth } = useMainGridWidth()
  const gridRenderCount = useRef(0)
  gridRenderCount.current += 1
  if (typeof window !== 'undefined' && (window as unknown as { __GRID_DEBUG?: boolean }).__GRID_DEBUG) {
    console.log(`[GridContent] render #${gridRenderCount.current}`)
  }

  const ctxValue = { mainGridWidth, gridNodeProps, setNodeProps, isEditMode }

  // Altura mínima sugerida basada en lo persistido en demo-grid (heightPx).
  // En modo edición sumamos el alto fijo de los slots entre filas y el handle entre panels.
  const EMPTY_ROW_H_PX = 12
  const ROW_HANDLE_H_PX = 4
  const sumRowsPx = orderedRowIds.reduce((acc, rowId) => acc + (gridNodeProps[rowId]?.heightPx ?? DEFAULT_ROW_HEIGHT_PX), 0)
  const extrasPx = isEditMode ? (orderedRowIds.length + 1) * EMPTY_ROW_H_PX + Math.max(0, orderedRowIds.length - 1) * ROW_HANDLE_H_PX : 0
  const suggestedMinHeightPx = sumRowsPx + extrasPx
  const mergedMinHeightStyle =
    typeof minHeightStyle === 'string' && minHeightStyle.endsWith('px')
      ? `${Math.max(parseFloat(minHeightStyle), suggestedMinHeightPx)}px`
      : (typeof minHeightStyle === 'string' ? minHeightStyle : `${suggestedMinHeightPx}px`)

  const gridProps = { ref: gridRef, style: { minHeight: mergedMinHeightStyle } }

  return (
    <GridContextProvider value={ctxValue}>
      <div className="relative z-10 flex h-full min-h-full w-full flex-col">
        {orderedRowIds.length === 0 ? (
          isEditMode ? (
            <div {...gridProps} className="flex min-h-0 flex-1 flex-col">
              <EmptyItemSlot
                key="empty-0"
                slotKind="row"
                slotIndex={0}
                fillContainer
                fillGridHeight
              />
            </div>
          ) : (
            <div {...gridProps} />
          )
        ) : (
          <ResizablePanelGroup
            {...gridProps}
            orientation="vertical"
            className={cn('flex w-full relative min-h-0', className)}
          >
            {/* row-slot-0: antes de la primera fila */}
            {isEditMode && (
              <EmptyItemSlot slotKind="row" slotIndex={0} />
            )}

            {orderedRowIds.map((rowId, rowIndex) => {
              const rowItemIds = items[rowId] ?? []
              return (
                <React.Fragment key={rowId}>
                  <Row
                    id={rowId}
                    panel={{
                      id: rowId,
                      defaultSize: `${gridNodeProps[rowId]?.heightPx ?? DEFAULT_ROW_HEIGHT_PX}px`,
                      minSize: 24,
                    }}
                    children={rowItemIds.map((itemId, itemIndex) => ({
                      id: itemId,
                      node: renderNode({
                        id: itemId,
                        containerId: rowId,
                        index: itemIndex,
                        items,
                        orientation: 'row',
                      }),
                    }))}
                    index={rowIndex}
                    totalRows={orderedRowIds.length}
                    isEditMode={isEditMode}
                  />

                  {/* row-slot-(rowIndex+1): entre filas, y también después de la última */}
                  {isEditMode && (
                    <EmptyItemSlot slotKind="row" slotIndex={rowIndex + 1} />
                  )}
                </React.Fragment>
              )
            })}

            {/* Panel espaciador invisible (solo edición): ocupa el resto del alto para que la última row sea redimensionable desde abajo */}
            {isEditMode && (
              <ResizablePanel
                id="__grid-spacer__"
                defaultSize="60%"
                minSize={0}
                className="min-h-0"
              >
                <div className="w-full h-full min-h-0" aria-hidden />
              </ResizablePanel>
            )}
          </ResizablePanelGroup>
        )}
      </div>
    </GridContextProvider>
  )
}
