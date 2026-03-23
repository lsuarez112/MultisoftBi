# Contenedores (grid-structure)

Contenedores y slots vacíos (emptys) para la grilla final del dashboard. Basados en `src/components/dashboard/demo/containers`; aquí se documentan y se usan como API estable del módulo `grid-structure`.

## Dependencias

- **@dnd-kit/react**: `useDraggable`, `useDroppable`, `useDragOperation`
- **@dnd-kit/collision**: `pointerIntersection`
- **Tipos/IDs**: `@/components/dashboard/grid-structure/types` (`getRowSlotId`, `getItemSlotId`, `getColumnSlotId`, constantes)

## Emptys (slots droppable)

Zonas donde se puede soltar un elemento; no renderizan contenido propio, solo marcan posición.

| Componente        | Uso | Id / formato | Acepta |
|-------------------|-----|--------------|--------|
| **EmptyItemSlot** (slotKind=item) | Entre ítems dentro de un contenedor (Row o Column) | `getItemSlotId(containerId, slotIndex)` | `item`, `catalog-widget` (y `row` si orientation=column) |
| **EmptyItemSlot** (slotKind=row) | Entre filas del grid | `getRowSlotId(slotIndex)` (ej. `row-slot-0`) | `item`, `row`, `catalog-widget` |
| **EmptyColumn**   | Entre columnas dentro de una fila | `getColumnSlotId(rowId, slotIndex)` (ej. `column-slot:row-1:0`) | `item`, `column` |

- **EmptyItemSlot** recibe `orientation: 'row' | 'column'`: en `row` el slot es una franja vertical fina; en `column` es una franja horizontal fina.
- El handler de drag-end (p. ej. `handleDragEnd` en demo) debe interpretar estos ids para actualizar el store (`gridRowOrder`, `gridItems`, o estructura de columnas cuando exista).

## Contenedores

| Componente | Descripción | DnD |
|------------|-------------|-----|
| **Row**    | Fila horizontal (`flex-row`). Contiene ítems u otras columnas. | Solo **draggable** (`row`). |
| **Column** | Columna vertical (`flex-col`). Pensado para vivir dentro de una Row. | Solo **draggable** (`column`). |

- Los contenedores **no son droppable**: quien recibe el drop son los **empties** (EmptyItemSlot con slotKind row/item, EmptyColumn). La cantidad de hijos y el reorden se resuelven con el **estado** (rowOrder, items) y el **id del empty** donde se suelta (handleDragEnd usa `row-slot-N`, `item-slot:...`, etc.).
- **Row**: props `id`, `index`, `totalRows`, `children`.
- **Column**: props `id`, `index`, `totalColumns`, `children`.

## Uso típico

- **MainGrid** (o la grilla que use grid-structure) renderiza una secuencia de `EmptyItemSlot` (slotKind=row) y `Row`; cada `Row` puede incluir `EmptyItemSlot` (slotKind=item) + ítems (y en el futuro `EmptyColumn` + `Column`).
- Para un Row con ítems en horizontal: entre cada par de ítems un `EmptyItemSlot` con `orientation="row"` y `containerId={rowId}`.
- Para un Row con columnas: entre cada par de columnas un `EmptyColumn` con `rowId` y `slotIndex`; cada `Column` usa `EmptyItemSlot` con `orientation="column"` entre sus ítems.

## Parsing de slots (demo/types)

- `parseRowSlotIndex(id)` → índice del slot entre filas.
- `parseItemSlotTarget(id)` → `{ containerId, slotIndex }`.
- `parseColumnSlotTarget(id)` → `{ rowId, slotIndex }`.

Utilizar estos en `handleDragEnd` para decidir dónde insertar o mover filas/columnas/ítems.
