/**
 * Normaliza los ids de cada row a índice numérico ("0", "1", ...).
 * Remapea `items` respetando el contenido por posición en `order`.
 * Usado en handleDragEnd tras insertar/mover filas.
 */
export function normalizeRowIds(
  order: string[],
  items: Record<string, string[]>
): { order: string[]; items: Record<string, string[]> } {
  const nextOrder = order.map((_, i) => String(i))
  const nextItems: Record<string, string[]> = {}
  order.forEach((oldId, i) => {
    nextItems[String(i)] = items[oldId] ?? []
  })
  return { order: nextOrder, items: nextItems }
}
