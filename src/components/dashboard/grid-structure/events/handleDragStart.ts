/**
 * handleDragStart — Se ejecuta cuando el usuario empieza a arrastrar.
 *
 * Uso: feedback de UI (estado "dragging", ghost, cerrar panel del catálogo,
 * deshabilitar acciones), no mutar rowOrder/items.
 */

import { asDndEvent } from '@/components/dashboard/grid-structure/types'

export function handleDragStart(event: unknown): void {
  const e = asDndEvent(event)
  const _source = e.operation?.source
  // Opcional: setDraggingState(source), scroll lock, etc.
}
