import React from 'react'
import { useDroppable, useDragOperation } from '@dnd-kit/react'
import { pointerIntersection } from '@dnd-kit/collision'
import { cn } from '@/lib/utils'
import { getColumnSlotId } from '@/components/dashboard/grid-structure/types'

/**
 * **Empty Column** — Slot droppable entre columnas dentro de una fila.
 *
 * Al soltar aquí (ítem o columna), el padre puede insertar una columna en este
 * índice. Id del droppable: `getColumnSlotId(rowId, slotIndex)` (ej. `column-slot:row-1:0`).
 *
 * Usa `@dnd-kit/react` (useDroppable, useDragOperation) y
 * `@dnd-kit/collision` (pointerIntersection). Acepta `['item', 'column']`.
 * Visual: franja vertical fina, altura de la fila.
 */
export function EmptyColumn({
  rowId,
  slotIndex,
}: {
  rowId: string
  slotIndex: number
}) {
  const id = getColumnSlotId(rowId, slotIndex)
  const { ref, isDropTarget } = useDroppable({
    id,
    type: 'column-slot',
    accept: ['item', 'column'],
    collisionDetector: pointerIntersection,
  })
  const { target } = useDragOperation()
  const isActive = isDropTarget || String(target?.id) === id

  return (
    <div
      ref={ref as React.Ref<HTMLDivElement>}
      className={cn(
        'my-1 px-1 h-full border border-transparent rounded-bubble transition-colors duration-150 shrink-0',
        isActive
          ? 'min-w-[40px] bg-primary/10 border-primary/30 border-dashed'
          : 'min-w-[6px] w-[6px] bg-black/3',
        isDropTarget && 'border-sky-500 bg-sky-100/80'
      )}
      aria-hidden
    />
  )
}

