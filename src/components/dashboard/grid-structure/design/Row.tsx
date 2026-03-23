import React, { type ReactNode } from 'react'
import { useDraggable } from '@dnd-kit/react'
import { Rows } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useGridStore } from '@/store/useGridStore'
import { DesignElementActions } from '@/components/dashboard/grid-structure/design/DesignElementActions'
import { EmptyItemSlot } from '@/components/dashboard/grid-structure/design/emptys/EmptyItemSlot'
import { ResizablePanel } from '@/components/ui/resizable'

/** Elemento hijo de la fila: id del nodo y nodo ya renderizado. */
export interface RowChild {
  id: string
  node: ReactNode
}

/** Props para que la Row se renderice como ResizablePanel (filas de nivel raíz en main-grid). */
export interface RowPanelProps {
  id: string
  /** Tamaño inicial (p. ej. `${heightPx}px` o porcentaje). */
  defaultSize: string | number
  minSize?: number
  className?: string
}

/**
 * **Contenedor Row** — Fila horizontal (layout flex-row).
 *
 * Si se pasa `panel`, la Row se envuelve en ResizablePanel y expone el resize vertical.
 * Si no se pasa `panel` (fila anidada), solo se renderiza el contenido.
 * Draggable solo desde el grip handle. Intercala EmptyItemSlot entre hijos.
 */
export const Row = React.memo(function Row({
  id,
  children,
  panel,
  index: _index,
  totalRows: _totalRows,
  isEditMode = false,
}: {
  id: string
  /** Hijos de la fila: id + nodo ya renderizado (p. ej. por renderNode). */
  children: RowChild[]
  /** Si se define, la Row se renderiza como ResizablePanel con estas props (alto, id, minSize). */
  panel?: RowPanelProps
  index: number
  totalRows: number
  /** Solo en modo edición se muestran acciones y se permite resize/drag. */
  isEditMode?: boolean
}) {
  const removeNode = useGridStore((s) => s.removeNode)
  const { ref: dragRef, handleRef, isDragging } = useDraggable({
    id,
    type: 'row',
    data: { type: 'container' as const },
  })

  const isEmptyRow = children.length === 0

  const content = (
    <div ref={isEditMode ? (dragRef as React.Ref<HTMLDivElement>) : undefined}
      className={cn('w-full h-full', isDragging && isEditMode && 'opacity-60')}
    >
      <div
        className={cn(
          'group relative w-full h-full flex flex-row flex-nowrap gap-1 min-w-0 overflow-hidden transition-colors'
        )}
      >
        {isEditMode && (
          <DesignElementActions
            infoIcon={<Rows className="size-4" />}
            onDelete={() => removeNode(id)}
            orientation="vertical"
            position="left"
            gripRef={handleRef as React.Ref<HTMLDivElement>}
          />
        )}
        {children.flatMap((child, itemIndex) => [
          <EmptyItemSlot
            key={`slot-${id}-${itemIndex}`}
            containerId={id}
            slotIndex={itemIndex}
            orientation="row"
          />,
          <React.Fragment key={child.id}>{child.node}</React.Fragment>,
        ])}
        <EmptyItemSlot
          key={`slot-${id}-${children.length}`}
          containerId={id}
          slotIndex={children.length}
          orientation="row"
          fillContainer={isEmptyRow}
        />
      </div>
    </div>
  )

  if (panel) {
    return (
      <ResizablePanel
        id={panel.id}
        defaultSize={panel.defaultSize}
        minSize={panel.minSize}
        className={cn('min-h-0', panel.className)}
      >
        {content}
      </ResizablePanel>
    )
  }

  return content
})
