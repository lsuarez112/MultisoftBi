import { ROW_SLOT_PREFIX } from './constants'

export function getRowSlotId(index: number): string {
  return `${ROW_SLOT_PREFIX}${index}`
}

export function parseRowSlotIndex(id: string | number): number | null {
  const s = String(id)
  if (!s.startsWith(ROW_SLOT_PREFIX)) return null
  const n = parseInt(s.slice(ROW_SLOT_PREFIX.length), 10)
  return Number.isNaN(n) ? null : n
}

/** Prefijo para slots entre columnas dentro de una fila. "column-slot:rowId:0" = en row rowId, antes de la primera columna. */
export const COLUMN_SLOT_PREFIX = 'column-slot:'

/** Prefijo para slots entre items dentro de un contenedor. "item-slot:containerId:index". */
const ITEM_SLOT_PREFIX = 'item-slot:'

export function getItemSlotId(containerId: string, slotIndex: number): string {
  return `${ITEM_SLOT_PREFIX}${containerId}:${slotIndex}`
}

export function parseItemSlotTarget(
  id: string | number
): { containerId: string; slotIndex: number } | null {
  const s = String(id)
  if (!s.startsWith(ITEM_SLOT_PREFIX)) return null
  const rest = s.slice(ITEM_SLOT_PREFIX.length)
  const lastColon = rest.lastIndexOf(':')
  if (lastColon === -1) return null
  const containerId = rest.slice(0, lastColon)
  const n = parseInt(rest.slice(lastColon + 1), 10)
  if (Number.isNaN(n) || n < 0) return null
  return { containerId, slotIndex: n }
}

export function getColumnSlotId(rowId: string, slotIndex: number): string {
  return `${COLUMN_SLOT_PREFIX}${rowId}:${slotIndex}`
}

export function parseColumnSlotTarget(
  id: string | number
): { rowId: string; slotIndex: number } | null {
  const s = String(id)
  if (!s.startsWith(COLUMN_SLOT_PREFIX)) return null
  const rest = s.slice(COLUMN_SLOT_PREFIX.length)
  const lastColon = rest.lastIndexOf(':')
  if (lastColon === -1) return null
  const rowId = rest.slice(0, lastColon)
  const n = parseInt(rest.slice(lastColon + 1), 10)
  if (Number.isNaN(n) || n < 0) return null
  return { rowId, slotIndex: n }
}
