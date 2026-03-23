# Tipos (grid-structure)

Tipos, constantes y helpers de la grilla. Referencia: `@/components/dashboard/demo/types`; aquí vive lo que grid-structure usa para ser autónomo.

## Contenido

| Archivo | Exporta | Uso en grid-structure |
|---------|---------|------------------------|
| **constants** | `DND_GRID_ROOT_ID`, `ROW_SLOT_PREFIX`, `CONTAINERS_GROUP`, `WIDGETS_GROUP`, `MAIN_GRID_TYPE` | Ids del root y grupos DnD; main-grid, EmptyItemSlot (slotKind=row). |
| **slots** | `getRowSlotId`, `parseRowSlotIndex`, `getItemSlotId`, `parseItemSlotTarget`, `getColumnSlotId`, `parseColumnSlotTarget`, prefijos | Construcción y parsing de ids de slots; containers, handleDragEnd. |
| **order** | `normalizeRowIds` | Normalizar ids de filas tras mover/insertar; handleDragEnd. |
| **dnd-event** | `DraggableData`, `DndEventShape`, `asDndEvent`, `GridDndSetters` | Forma del evento en handlers; contrato de handleDragEnd. |

## No incluido (queda en demo/types)

- **initial-state** (`INITIAL_DEMO_ITEMS`): estado inicial de la demo.
- **order**: `moveRowOrder`, `getNextRowId` — usados por flujos sortable/demo, no por la grilla actual.

Si la demo o el catálogo necesitan los mismos valores (p. ej. `DND_GRID_ROOT_ID`), pueden seguir usando demo/types o importar desde aquí según convenga.
