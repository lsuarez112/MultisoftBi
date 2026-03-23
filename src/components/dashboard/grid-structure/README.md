# grid-structure

Módulo de la **grilla principal del dashboard**: estructura de filas, contenedores y slots donde se colocan los widgets. Es la grilla “final” que consume el estado del store (`gridRowOrder`, `gridItems`) y se renderiza dentro del `DragDropProvider`.

## Estructura

- **`main/`** – Grilla principal (`MainGrid`): raíz no droppable; slots entre filas y entre ítems (`EmptyItemSlot` con slotKind row/item), filas (Row) e ítems (Item). Parametrizable (clases, altura mínima, debug).
- **`containers/`** – Contenedores y slots vacíos (emptys) finales: ver [containers/README.md](./containers/README.md).
  - **Emptys**: `EmptyItemSlot` (entre ítems y entre filas según slotKind), `EmptyColumn` (entre columnas).
  - **Contenedores**: `Row` (horizontal), `Column` (vertical).
- **`events/`** – Handlers de DnD (handleDragEnd, handleBeforeDragStart, handleDragStart, handleDragMove, handleDragOver): ver [events/README.md](./events/README.md). Prioridad de implementación y uso con widget catalog documentados ahí.
- **`types/`** – Constantes, slots (ids y parsing), normalización de orden y forma del evento DnD: ver [types/README.md](./types/README.md). Referencia: demo/types; aquí solo lo que usa la grilla.

## Dependencias

- **Widgets**: `Item` desde `@/components/dashboard/grid-structure/widgets`.
- **Tipos/IDs**: propios en `grid-structure/types`; demo/types queda para estado inicial y flujos demo.

## Librerías usadas en `main/main-grid.tsx`

| Librería | Uso |
|----------|-----|
| **react** | Renderizado base del componente. |
| **@dnd-kit/react** | `useDroppable`: convierte el contenedor raíz en zona de drop para que, al soltar widgets o filas, el handler (p. ej. `handleDragEnd`) pueda crear filas o reordenar. |
| **@dnd-kit/collision** | `pointerIntersection`: detector de colisión por posición del puntero (no por el centro del elemento arrastrado), para que slots finos y zonas pequeñas reciban bien el highlight (borde rojo). |
| **@/lib/utils** | `cn`: clases condicionales en el root y en el estado de drop target. |

## Rendimiento y React.memo

Al actualizar la grilla (`setGridStructure`), **Dashboard** y **MainGrid** se re-renderizan. **EmptyItemSlot**, **Item**, **Row** y **Column** están envueltos en **React.memo** para evitar re-renders cuando sus props no cambian.

### Comparación superficial (shallow) y tipos de props

- **Props primitivas (string, number, boolean)**: memo funciona bien. **EmptyItemSlot** (`slotKind`, `containerId`, `slotIndex`, `orientation`, `fillContainer`) e **Item** (`id`, `index`, `fatherContainer`) solo reciben primitivos, así que la memoización se cumple: solo re-renderizan cuando cambia alguna de esas props.
- **Row y Column** reciben además **`children`**: es el resultado de un `flatMap` en el padre, así que en cada render del padre se crea un **nuevo array** de elementos. La comparación superficial ve `children !== previous.children` (referencia distinta) y **Row/Column se re-renderizan** cuando el padre re-renderiza. El memo en Row/Column solo evita re-render cuando el padre se re-renderiza por otra razón y las props (id, index, totalRows y la ref de children) coinciden, lo cual es poco frecuente.

### Si en el futuro se pasan callbacks (ej. onEdit)

Si se añaden props que sean **funciones** (p. ej. `onEdit`, `onRemove`), la referencia de la función debe ser estable; si no, cambia en cada render del padre y **React.memo deja de ser efectivo** (siempre re-render). Para evitarlo, el **componente padre** debe definir esos callbacks con **useCallback** y dependencias correctas. Ejemplo:

```tsx
const handleEdit = useCallback((id: string) => { ... }, [])
<Item id={itemId} onEdit={handleEdit} ... />
```

## Uso

`MainGrid` incluye el `DragDropProvider` y usa los handlers de `events/`. La página solo pasa datos y setters:

```tsx
<MainGrid
  rowOrder={gridRowOrder}
  items={gridItems}
  setGridStructure={setGridStructure}
  minHeight="300px"
/>
```
