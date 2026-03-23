import React, { useCallback, useEffect, useState } from 'react'
import { Resizable } from 're-resizable'
import type { NumberSize, ResizeDirection } from 're-resizable'
import { useDraggable } from '@dnd-kit/react'
import { GripVertical } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MIN_NODE_WIDTH_PX } from '@/components/dashboard/grid-structure/config'
import { ResizeHandleRight, HANDLE_SIZE_PX, HANDLE_BAR_WIDTH_PX } from '@/components/dashboard/grid-structure/design/ResizeHandle'

/**
 * **Contenedor Column** — Columna vertical (layout flex-col).
 *
 * Draggable solo desde el grip handle (GripVertical). Los drops los reciben los empties.
 * - Tipo DnD: `column`; data: `{ type: 'container' }`.
 * Resizable solo desde la derecha (re-resizable enable: { right: true }).
 * Draggable solo desde el grip handle (GripVertical).
 * - bounds: si es 'parent', el ancho queda limitado al contenedor padre.
 */
export const Column = React.memo(function Column({
  children,
  id,
  widthPx,
  minWidth,
  onResizeStop,
  bounds,
  isEditMode = false,
}: {
  children: React.ReactNode
  id: string
  /** Ancho actual en px (si no se pasa, ocupa 100%). */
  widthPx?: number
  minWidth?: number
  onResizeStop?: (id: string, delta: NumberSize) => void
  /** Si es 'parent', usa bounds=\"parent\" y el ancho lo limita el contenedor. */
  bounds?: 'parent'
  /** Solo en modo edición se permiten acciones de drag/resize. */
  isEditMode?: boolean
}) {
  const { ref: dragRef, handleRef, isDragging } = useDraggable({
    id,
    type: 'column',
    data: { type: 'container' as const },
  })

  const minW = minWidth ?? MIN_NODE_WIDTH_PX * 2
  const [displayWidth, setDisplayWidth] = useState<number | string>(widthPx ?? '100%')

  useEffect(() => {
    setDisplayWidth(widthPx ?? '100%')
  }, [widthPx])

  const handleResizeStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation()
  }, [])

  const handleResize = useCallback(
    (_e: MouseEvent | TouchEvent, _dir: ResizeDirection, _ref: HTMLElement, delta: NumberSize) => {
      setDisplayWidth((w) => {
        const current = typeof w === 'number' ? w : widthPx ?? 0
        return Math.max(minW, current + delta.width)
      })
    },
    [minW, widthPx]
  )

  const handleResizeStop = useCallback(
    (_e: MouseEvent | TouchEvent, _dir: ResizeDirection, _ref: HTMLElement, delta: NumberSize) => {
      onResizeStop?.(id, delta)
    },
    [id, onResizeStop]
  )

  useEffect(() => {
    // Debug temporal: ver bounds efectivo del Resizable
    console.log('[Column] bounds', { id, bounds: bounds ?? '(none)' })
  }, [id, bounds])

  return (
    <Resizable
      size={{ width: displayWidth, height: '100%' }}
      enable={isEditMode ? { right: true } : false}
      handleComponent={isEditMode ? { right: <ResizeHandleRight /> } : undefined}
      handleStyles={
        isEditMode
          ? {
              right: {
                right: 0,
                width: `${HANDLE_SIZE_PX}px`,
                height: `${HANDLE_BAR_WIDTH_PX}px`,
                top: '50%',
                transform: 'translateY(-50%)',
                cursor: 'ew-resize',
              },
            }
          : undefined
      }
      bounds={bounds === 'parent' ? 'parent' : undefined}
      minWidth={minW}
      onResizeStart={isEditMode ? handleResizeStart : undefined}
      onResize={isEditMode ? handleResize : undefined}
      onResizeStop={isEditMode ? handleResizeStop : undefined}
      className={cn(
        'h-full min-w-0 overflow-hidden transition-colors',
        isDragging && isEditMode && 'opacity-60'
      )}
      style={{ position: 'relative' }}
    >
      <div
        ref={isEditMode ? (dragRef as React.Ref<HTMLDivElement>) : undefined}
        className={cn(
          'relative flex flex-col items-stretch gap-1 w-full h-full',
          !isEditMode && 'cursor-default'
        )}
      >
        {isEditMode && (
          <div
            ref={handleRef as React.Ref<HTMLDivElement>}
            className="absolute right-0 top-0 z-20 flex items-center justify-center bg-red-500 text-white rounded-bl-lg cursor-grab active:cursor-grabbing"
            style={{ width: 24, height: 24 }}
            title="Mover columna"
          >
            <GripVertical className="size-4" />
          </div>
        )}
        {children}
      </div>
    </Resizable>
  )
})

