/**
 * handleDragOver — Se ejecuta cuando el elemento arrastrado está sobre un droppable.
 *
 * Uso: logs de depuración, métricas, o feedback visual que no requiera estado
 * (el highlight del drop target lo hace @dnd-kit con isDropTarget). No mutar
 * rowOrder/items; la decisión final es en handleDragEnd.
 */

import { asDndEvent } from '@/components/dashboard/grid-structure/types'

export function handleDragOver(event: unknown): void {
  const e = asDndEvent(event)
  const { source, target } = e.operation
  if (source?.id != null && target?.id != null) {
    // Opcional: log, analytics
  }
}
