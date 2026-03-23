import React from 'react'
import { useDroppable, useDragOperation } from '@dnd-kit/react'
import { pointerIntersection } from '@dnd-kit/collision'
import { cn } from '@/lib/utils'
import { getItemSlotId, getRowSlotId, CONTAINERS_GROUP } from '@/components/dashboard/grid-structure/types'
import { ResizableHandle, ResizablePanel } from '@/components/ui/resizable'

/**
 * Orientación del slot (solo cuando slotKind === 'item'):
 * - row: franja vertical fina (entre ítems en disposición horizontal).
 * - column: franja horizontal fina (entre ítems en disposición vertical).
 */
export type SlotOrientation = 'row' | 'column'

/**
 * Tipo de slot: dónde se usa y qué acepta.
 * - item: entre ítems dentro de un contenedor (Row o Column); id = item-slot:containerId:index.
 * - row: entre filas del grid raíz; id = row-slot-N (mismo que antes EmptyRow).
 */
export type SlotKind = 'item' | 'row'

export interface EmptyItemSlotPropsBase {
  slotIndex: number
  /** Si true, ocupa todo el espacio del contenedor. Usar cuando sea el único slot (grid/fila/columna vacía). */
  fillContainer?: boolean
  /**
   * Solo para slotKind="row": si true, el slot ocupa todo el alto del contenedor del grid.
   * El contenedor que use este slot debe dar altura (p. ej. flex flex-col h-full).
   */
  fillGridHeight?: boolean
}

export interface EmptyItemSlotPropsItem extends EmptyItemSlotPropsBase {
  slotKind?: 'item'
  containerId: string
  orientation: SlotOrientation
}

export interface EmptyItemSlotPropsRow extends EmptyItemSlotPropsBase {
  slotKind: 'row'
  containerId?: never
  orientation?: never
}

export type EmptyItemSlotProps = EmptyItemSlotPropsItem | EmptyItemSlotPropsRow

/**
 * **Empty slot** — Único componente droppable para capturar DnD.
 *
 * - slotKind **row** (orientación implícita horizontal): slot entre filas del grid.
 *   Id = row-slot-N, acepta item/row/catalog-widget. fillContainer = tablero vacío.
 * - slotKind **item** (default): slot entre ítems en Row (orientation=row) o Column (orientation=column).
 *   Id = item-slot:containerId:index, acepta según orientation.
 *
 * handleDragEnd distingue por el id (row-slot-* vs item-slot:*) y ejecuta la acción correspondiente.
 */
export const EmptyItemSlot = React.memo(function EmptyItemSlot(
  props: EmptyItemSlotProps
) {
  const { slotIndex, fillContainer = false, fillGridHeight = false } = props
  const isRowSlot = props.slotKind === 'row'

  const id = isRowSlot
    ? getRowSlotId(slotIndex)
    : getItemSlotId(props.containerId, slotIndex)

  const { ref, isDropTarget } = useDroppable({
    id,
    type: isRowSlot ? CONTAINERS_GROUP : 'item-slot',
    accept: isRowSlot
      ? ['item', 'row', 'catalog-widget']
      : props.orientation === 'column'
        ? ['item', 'catalog-widget', 'row']
        : ['item', 'catalog-widget'],
    collisionDetector: pointerIntersection,
  })
  const { target } = useDragOperation()
  const isActive = isDropTarget || String(target?.id) === id

  // Visual: row slot = barra horizontal (entre filas); item slot = por orientation
  const isVerticalStrip = !isRowSlot && props.orientation === 'row' // franja vertical entre ítems en fila

  const label =
    fillContainer && (isRowSlot ? 'Tablero vacío' : isVerticalStrip ? 'Fila vacía' : 'Columna vacía')

  // slotKind="row" dentro de un ResizablePanelGroup:
  // - Si fillContainer (tablero vacío), renderizar como Panel (disabled) para ocupar espacio y ser droppable.
  // - Si no, renderizar como Separator droppable (punto de resize + drop entre panels).
  if (isRowSlot && (fillContainer || fillGridHeight)) {
    return (
      <ResizablePanel
        id={`__row-slot-panel__${slotIndex}`}
        defaultSize="100%"
        minSize={0}
        disabled
        elementRef={ref as unknown as React.RefObject<HTMLDivElement>}
        className={cn('min-h-0', fillGridHeight && 'h-full')}
      >
        <div
          className={cn(
            'h-full w-full min-h-0 border border-transparent rounded-bubble transition-colors duration-150',
            'flex items-center justify-center text-[11px] font-mono text-muted-foreground',
            isActive && 'bg-primary/10 border-primary/30 border-dashed',
            !isActive && 'bg-black/3',
            isDropTarget && 'border-sky-500 bg-sky-100/80'
          )}
          aria-hidden
        >
          {label ?? null}
        </div>
      </ResizablePanel>
    )
  }

  if (isRowSlot) {
    return (
      <ResizableHandle
        elementRef={ref as unknown as React.RefObject<HTMLDivElement>}
        withHandle
        className={cn(
          'data-[panel-group-direction=vertical]:h-3 data-[panel-group-direction=vertical]:w-full',
          'bg-transparent',
          isActive && 'bg-primary/10',
          isDropTarget && 'bg-sky-100/80'
        )}
        aria-hidden
      />
    )
  }

  return (
    <div
      ref={ref as React.Ref<HTMLDivElement>}
      className={cn(
        'border border-transparent rounded-bubble transition-colors duration-150',
        fillContainer ? 'flex-1 min-w-0 min-h-0' : 'shrink-0',
        // Row slot: full width, thin height (o flex-1 si fillContainer; h-full si fillGridHeight)
        isRowSlot && !fillContainer && 'w-full h-3',
        isRowSlot && fillContainer && 'flex flex-col items-center justify-center',
        isRowSlot && fillGridHeight && 'h-full min-h-0',
        // Item slot row (vertical strip)
        isVerticalStrip && !fillContainer && 'px-1 min-w-[6px] w-[6px] self-stretch',
        isVerticalStrip && fillContainer && 'self-stretch w-full',
        // Item slot column (horizontal strip)
        !isRowSlot && props.orientation === 'column' && !fillContainer && 'my-1 py-1 min-h-[6px] h-[6px] w-full',
        !isRowSlot && props.orientation === 'column' && fillContainer && 'w-full self-stretch my-1 py-1',
        isActive && 'bg-primary/10 border-primary/30 border-dashed',
        !isActive && 'bg-black/3',
        isDropTarget && 'border-sky-500 bg-sky-100/80',
        fillContainer && 'flex items-center justify-center text-[11px] font-mono text-muted-foreground'
      )}
      aria-hidden
    >
      {label ?? null}
    </div>
  )
})
