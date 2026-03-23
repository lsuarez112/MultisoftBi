/**
 * handleDragEnd — Resuelve el drop y actualiza orderedRowIds/items de forma inmutable.
 *
 * Único handler que muta estado de la grilla. Se usa en el DragDropProvider que envuelve la grilla (p. ej. en Dashboard).
 *
 * @param event - Evento de finalización de drag de @dnd-kit. Se espera:
 *   - event.operation.source: { id, type?: 'row'|'column', data?: DraggableData }
 *   - event.operation.target: { id } (droppable donde se soltó)
 *   - event.canceled: si true, no se aplican cambios
 * @param setters - Snapshot actual (orderedRowIds, items) y setGridStructure(orderedRowIds, items).
 *   Si no se pasa, la función no hace nada.
 */

import {
  parseRowSlotIndex,
  parseItemSlotTarget,
  normalizeRowIds,
  asDndEvent,
  type GridDndSetters,
  type DraggableData,
  type DndEventShape,
} from '@/components/dashboard/grid-structure/types'

// ---------------------------------------------------------------------------
// Helpers inmutables (layout)
// ---------------------------------------------------------------------------

/**
 * Devuelve una copia de items sin el elemento en el contenedor indicado.
 */
function removeFromItems(
  items: Record<string, string[]>,
  containerId: string,
  itemId: string
): Record<string, string[]> {
  const list = items[containerId]
  if (!Array.isArray(list) || !list.includes(itemId)) return { ...items }
  return {
    ...items,
    [containerId]: list.filter((id) => id !== itemId),
  }
}

/**
 * Inserta un elemento en el array en el índice dado. Inmutable (sin splice sobre el original).
 */
function insertInArray<T>(array: readonly T[], index: number, item: T): T[] {
  const safeIndex = Math.max(0, Math.min(index, array.length))
  return [...array.slice(0, safeIndex), item, ...array.slice(safeIndex)]
}

/**
 * Genera un id temporal para una fila nueva. Se reemplaza por índice en normalizeRowIds.
 */
function nextPendingRowId(order: string[]): string {
  return `__pending__${order.length}`
}

/**
 * Crea una nueva fila en la posición indicada con el item como único hijo.
 * Opcionalmente quita el item del contenedor de origen (fromGroup).
 */
function createNewRow(
  order: string[],
  items: Record<string, string[]>,
  itemId: string,
  atIndex: number,
  fromGroup?: string
): { order: string[]; items: Record<string, string[]> } {
  const pendingId = nextPendingRowId(order)
  const nextOrder = insertInArray(order, atIndex, pendingId)
  let nextItems = { ...items, [pendingId]: [itemId] }
  if (fromGroup) {
    nextItems = removeFromItems(nextItems, fromGroup, itemId)
  }
  return { order: nextOrder, items: nextItems }
}

// ---------------------------------------------------------------------------
// Source / contexto
// ---------------------------------------------------------------------------

function isDraggableData(d: unknown): d is DraggableData {
  return (
    typeof d === 'object' &&
    d !== null &&
    'type' in d &&
    (d as { type: string }).type !== undefined
  )
}

/**
 * Extrae DraggableData del source. Soporta data directo o data.current (ref).
 */
function getSourceData(source: DndEventShape['operation']['source']): DraggableData | undefined {
  const data = source?.data
  if (!data) return undefined
  const raw = typeof data === 'object' && data !== null && 'current' in data
    ? (data as { current?: unknown }).current
    : data
  return isDraggableData(raw) ? raw : undefined
}

function findContainerForItem(
  items: Record<string, string[]>,
  itemId: string
): string | undefined {
  for (const [containerId, ids] of Object.entries(items)) {
    if (Array.isArray(ids) && ids.includes(itemId)) return containerId
  }
  return undefined
}

// ---------------------------------------------------------------------------
// Acciones que aplican cambios (todas inmutables + normalize al final)
// ---------------------------------------------------------------------------

function applyRowReorder(
  setters: GridDndSetters,
  order: string[],
  items: Record<string, string[]>,
  activeId: string,
  toIndex: number
): void {
  const fromIndex = order.indexOf(activeId)
  if (fromIndex === -1) return
  const orderWithoutSource = order.filter((_, i) => i !== fromIndex)
  const adjustedToIndex = toIndex > fromIndex ? toIndex - 1 : toIndex
  const nextOrder = insertInArray(
    orderWithoutSource,
    Math.min(adjustedToIndex, orderWithoutSource.length),
    activeId
  )
  const normalized = normalizeRowIds(nextOrder, items)
  setters.setGridStructure(normalized.order, normalized.items, nextOrder)
}

function applyNewRowAt(
  setters: GridDndSetters,
  order: string[],
  items: Record<string, string[]>,
  activeId: string,
  atIndex: number,
  fromGroup?: string
): void {
  const { order: nextOrder, items: nextItems } = createNewRow(
    order,
    items,
    activeId,
    atIndex,
    fromGroup
  )
  const normalized = normalizeRowIds(nextOrder, nextItems)
  setters.setGridStructure(normalized.order, normalized.items, nextOrder)
}

function applyItemInSlot(
  setters: GridDndSetters,
  items: Record<string, string[]>,
  activeId: string,
  fromGroup: string,
  containerId: string,
  toSlot: number
): void {
  const nextItems = removeFromItems(items, fromGroup, activeId)
  const targetList = nextItems[containerId] ?? []
  const newList = insertInArray(targetList, Math.min(toSlot, targetList.length), activeId)
  setters.setGridStructure(setters.orderedRowIds, { ...nextItems, [containerId]: newList })
}

/**
 * Mueve una fila (del nivel principal) a un item-slot de una columna.
 * Quita la fila de orderedRowIds e inserta su id en items[containerId] en toSlot.
 */
function applyRowIntoColumn(
  setters: GridDndSetters,
  order: string[],
  items: Record<string, string[]>,
  rowId: string,
  containerId: string,
  toSlot: number
): void {
  const nextOrder = order.filter((id) => id !== rowId)
  const targetList = items[containerId] ?? []
  const newList = insertInArray(targetList, Math.min(toSlot, targetList.length), rowId)
  setters.setGridStructure(nextOrder, { ...items, [containerId]: newList })
}

// ---------------------------------------------------------------------------
// Handler principal
// ---------------------------------------------------------------------------

export function handleDragEnd(event: unknown, setters?: GridDndSetters): void {
  const e = asDndEvent(event)
  const { source, target } = e.operation
  if (e.canceled || !source || !setters) return

  const targetId = target?.id != null ? String(target.id) : null
  const slotIndex = targetId != null ? parseRowSlotIndex(targetId) : null
  const itemSlot = targetId != null ? parseItemSlotTarget(targetId) : null
  const data = getSourceData(source)
  const sourceType = (source as { type?: string }).type
  const isContainer = data?.type === 'container'
  const isRowContainer = isContainer && sourceType === 'row'

  const currentOrder = setters.orderedRowIds
  const currentItems = setters.items
  const activeId = String(source.id)
  const fromGroup =
    data?.type === 'widget'
      ? data.containerId
      : findContainerForItem(currentItems, activeId)

  // --- Fila soltada en item-slot (columna): mover la fila como hijo de la columna
  if (isRowContainer && itemSlot) {
    const { containerId, slotIndex: toSlot } = itemSlot
    applyRowIntoColumn(setters, currentOrder, currentItems, activeId, containerId, toSlot)
    return
  }

  // --- Contenedor (fila) en row-slot (slot entre filas): reordenar, insertar esa fila en slotIndex
  if (isRowContainer && slotIndex !== null && slotIndex >= 0) {
    applyRowReorder(setters, currentOrder, currentItems, activeId, slotIndex)
    return
  }

  // --- Widget o contenedor que no sea row soltado en row-slot: crear fila en esa posición e insertar el source
  if (
    slotIndex !== null &&
    slotIndex >= 0 &&
    !isRowContainer &&
    (fromGroup !== undefined || isContainer)
  ) {
    applyNewRowAt(setters, currentOrder, currentItems, activeId, slotIndex, fromGroup)
    return
  }

  // --- Widget en item-slot: insertar en esa posición en el contenedor
  if (fromGroup && itemSlot) {
    const { containerId, slotIndex: toSlot } = itemSlot
    applyItemInSlot(setters, currentItems, activeId, fromGroup, containerId, toSlot)
    return
  }

  // --- Origen catálogo: crear widget y delegar en addWidgetFromCatalog si está disponible
  const rawData = (source as { data?: unknown }).data as
    | { current?: unknown }
    | { source?: string; widgetType?: string; label?: string; key?: string }
    | undefined

  const catalogData =
    rawData && typeof rawData === 'object' && 'current' in rawData
      ? (rawData.current as { source?: string; widgetType?: string; label?: string; key?: string } | undefined)
      : (rawData as { source?: string; widgetType?: string; label?: string; key?: string } | undefined)

  const isFromCatalog = catalogData?.source === 'catalog'

  if (isFromCatalog && setters.addWidgetFromCatalog && catalogData?.widgetType && catalogData.key) {
    // Drop en row-slot: crear nueva row con un único widget
    if (slotIndex !== null && slotIndex >= 0) {
      setters.addWidgetFromCatalog({
        widgetType: catalogData.widgetType,
        label: catalogData.label ?? catalogData.widgetType,
        key: catalogData.key,
        target: { type: 'row-slot', rowIndex: slotIndex },
      })
      return
    }

    // Drop en item-slot dentro de un contenedor existente
    if (itemSlot) {
      setters.addWidgetFromCatalog({
        widgetType: catalogData.widgetType,
        label: catalogData.label ?? catalogData.widgetType,
        key: catalogData.key,
        target: {
          type: 'item-slot',
          containerId: itemSlot.containerId,
          slotIndex: itemSlot.slotIndex,
        },
      })
      return
    }
  }
}
