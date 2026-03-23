/** Data que llevan los draggables (contenedor vs widget con containerId). */
export type DraggableData =
  | { type: 'container' }
  | { type: 'widget'; containerId: string }

/** Forma del evento que usamos en los handlers DnD. */
export interface DndEventShape {
  operation: {
    source?: {
      id: unknown
      type?: string
      initialGroup?: string
      data?: { current?: DraggableData }
    } | null
    target?: { id: unknown } | null
    position?: { x: number; y: number }
  }
  canceled?: boolean
  preventDefault?: () => void
}

export function asDndEvent(event: unknown): DndEventShape {
  return event as DndEventShape
}

/** Contrato que recibe handleDragEnd: snapshot del estado + setter atómico. */
export type GridDndSetters = {
  /** Lista ordenada de ids de las filas de nivel raíz. */
  orderedRowIds: string[]
  items: Record<string, string[]>
  /**
   * Actualiza orden e ítems. Si se pasó oldOrderedRowIds (ids antes de normalizar),
   * se re-mapean las props de las rows al nuevo orden para no perder heightPx.
   */
  setGridStructure: (orderedRowIds: string[], items: Record<string, string[]>, oldOrderedRowIds?: string[]) => void
  /**
   * (Opcional) Operación atómica para crear un widget desde el catálogo
   * y actualizar la estructura de la grilla en función del target.
   * Implementado por el store / Dashboard.
   */
  addWidgetFromCatalog?: (input: {
    widgetType: string
    label: string
    key: string
    target:
      | { type: 'row-slot'; rowIndex: number }
      | { type: 'item-slot'; containerId: string; slotIndex: number }
  }) => void
}
