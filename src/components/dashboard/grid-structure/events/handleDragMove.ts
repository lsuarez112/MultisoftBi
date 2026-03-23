/**
 * handleDragMove — Se ejecuta mientras el puntero se mueve durante el arrastre.
 *
 * Uso: scroll automático al acercarse a bordes, cursor personalizado, o
 * feedback visual que dependa de la posición. No actualizar estado de la grilla.
 */

import { asDndEvent } from '@/components/dashboard/grid-structure/types'

export function handleDragMove(event: unknown): void {
  const e = asDndEvent(event)
  const _position = e.operation?.position
  // Opcional: auto-scroll, custom cursor
}
