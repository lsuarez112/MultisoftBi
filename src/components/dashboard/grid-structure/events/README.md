# Eventos DnD (grid-structure)

Handlers de arrastrar y soltar para la grilla. Adaptados desde `@/components/dashboard/demo/events`; aquí viven como API del módulo grid-structure. Los tipos (`asDndEvent`, `DashboardDndSetters`, slots, `normalizeRowIds`) siguen en **demo/types** para no duplicar.

## Dónde se usan

| Handler | Dónde se usa | Qué hace |
|--------|---------------|----------|
| **handleDragEnd** | `DragDropProvider.onDragEnd` (MainGrid) | Resuelve target (row-slot, item-slot, raíz, fila) y actualiza `rowOrder` / `items` vía setters. **Único que muta estado de la grilla.** |
| **handleBeforeDragStart** | `DragDropProvider.onBeforeDragStart` | Decide si el drag está permitido; puede llamar `preventDefault()` (p. ej. modo solo lectura). |
| **handleDragStart** | `DragDropProvider.onDragStart` | Feedback de UI al iniciar (estado "dragging", cerrar catálogo, etc.). No muta grilla. |
| **handleDragOver** | `DragDropProvider.onDragOver` | Opcional: logs, analytics. El highlight del drop target lo hace @dnd-kit. No mutar estado. |
| **handleDragMove** | `DragDropProvider.onDragMove` | Opcional: auto-scroll en bordes, cursor personalizado. No mutar estado. |

## Prioridad de implementación

Pensando en **widget catalog** (se obtienen elementos y se arma la grilla):

1. **handleDragEnd** — **Crítica.** Ya implementado: reordenar filas, mover ítems entre filas/slots, crear fila al soltar en row-slot o en raíz. Sin esto el DnD no tiene efecto. Cuando el catálogo exista, habrá que extenderlo para: *origen = catálogo* (sin `fromGroup`) → crear widget en el store y asignarlo al target (row-slot o item-slot).

2. **handleBeforeDragStart** — **Alta.** Útil para: deshabilitar drag en modo solo lectura, o permitir drag solo desde catálogo cuando el ítem aún no está en la grilla. Implementar `shouldPreventDrag(source)` según `source.type` y contexto (editMode, permisos).

3. **handleDragStart** — **Media.** Mejora UX: marcar "está arrastrando", cerrar o colapsar el panel del catálogo, scroll lock. Se puede dejar vacío al inicio.

4. **handleDragOver** — **Baja.** Solo si se quieren logs o analytics por encima de qué droppable está el puntero. No necesario para el flujo básico.

5. **handleDragMove** — **Baja.** Solo si se necesita auto-scroll al acercarse a los bordes del viewport o comportamiento que dependa de la posición en tiempo real.

## Flujo con widget catalog (recomendaciones)

- **Catálogo como fuente:** Los ítems del catálogo serán draggables con `type: 'item'` (o un tipo `'catalog-widget'`). Al soltar en la grilla, `handleDragEnd` debe detectar que el origen no tiene `fromGroup` (no está en `items`) y entonces: (1) crear el widget en el store (id, tipo, metadata), (2) insertar ese id en el contenedor/slot correspondiente al `target`. Así se "arma la grid" desde el catálogo.
- **Un solo lugar de verdad:** Toda la mutación de la grilla (rowOrder, items, y en el futuro creación de widgets desde catálogo) debe ocurrir en `handleDragEnd`; el resto de handlers solo para permitir/bloquear y feedback de UI.
- **Tipos:** Mantener `DashboardDndSetters` y los tipos de evento en demo/types (o mover a un módulo compartido más adelante) para que tanto la grilla como el catálogo usen la misma forma de evento.
