/**
 * handleBeforeDragStart — Se ejecuta antes de iniciar el arrastre.
 *
 * Uso: decidir si el drag está permitido (modo solo lectura, permisos, origen desde catálogo).
 * Si shouldPreventDrag(source) devuelve true, se puede llamar preventDefault().
 */

import { asDndEvent } from '@/components/dashboard/grid-structure/types'

/** Si devuelve true, se puede llamar event.preventDefault() para impedir el drag. */
export function shouldPreventDrag(
  _source: { type?: string; id?: unknown } | undefined
): boolean {
  return false
}

export function handleBeforeDragStart(event: unknown): void {
  const e = asDndEvent(event)
  const source = e.operation?.source
  if (source && shouldPreventDrag(source)) {
    e.preventDefault?.()
    return
  }
}
