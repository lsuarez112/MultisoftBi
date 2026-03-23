# Analisis: Sistema de resize por bloques (step-based grid)

Objetivo: que los widgets y elementos de diseno de la grilla sean **redimensionables por bloques** (snap a steps), con un sistema de columnas horizontal global y steps verticales menores, integrado con DnD y modo edicion.

---

## 1. Sistema de steps globales

### 1.1 Step horizontal

- **N = 24** (configurable via variable global `GRID_COLUMNS`).
- `stepH = anchoMainGrid / GRID_COLUMNS`.
- Aplica a **todos** los hijos de Row (items, columns) sin importar nivel de anidamiento.
- El step se calcula contra el **ancho del main-grid**, no del padre inmediato.

### 1.2 Step vertical

- Valor menor al horizontal: `stepV` fijo en px (p. ej. 20px o 30px), configurable via `GRID_ROW_STEP`.
- Aplica a: alto de Rows y alto de items dentro de Columns.
- Alternativa: derivarlo del horizontal (`stepV = stepH / 2`), pero un valor fijo en px es mas predecible.

### 1.3 Configuracion global

```typescript
// grid-structure/config.ts (o similar)
export const GRID_COLUMNS = 24
export const GRID_ROW_STEP_PX = 20  // step vertical en px
```

---

## 2. Comportamiento por tipo de elemento

### 2.1 Row

| Propiedad | Valor |
|-----------|-------|
| **Ancho** | siempre 100% del main-grid o del contenedor (no resizable en X) |
| **Alto** | resizable en Y, en multiples de `GRID_ROW_STEP_PX` |
| **Default alto** | `defaultH * GRID_ROW_STEP_PX` (segun `DESIGN_WIDGET_CONFIGS.row`) |
| **Min alto** | `minH * GRID_ROW_STEP_PX` |
| **Hijos** | stretch al 100% del alto del Row |
| **resizeAxis** | `'y'` (ya esta en widgetConfig) |

Al aumentar el alto del Row, **todos sus hijos** crecen porque hacen stretch vertical.

### 2.2 Item dentro de Row

| Propiedad | Valor |
|-----------|-------|
| **Ancho** | resizable en X, en multiples de `stepH` (= anchoMainGrid / 24) |
| **Alto** | 100% del alto del Row padre (stretch, no resizable en Y) |
| **Default ancho** | `defaultW` steps (de `WIDGET_CONFIGS[type]`) |
| **Min ancho** | `minW` steps |
| **Max ancho** | espacio restante en el Row (24 - suma de hermanos) |
| **resizeAxis** | `'x'` |

### 2.3 Column dentro de Row

| Propiedad | Valor |
|-----------|-------|
| **Ancho** | resizable en X, en multiples de `stepH` (igual que un Item en Row) |
| **Alto** | 100% del alto del Row padre (stretch) |
| **Default ancho** | `defaultW` steps (de `DESIGN_WIDGET_CONFIGS.column` = 4) |
| **Min ancho** | `minW` steps (= 2) |
| **resizeAxis** | `'x'` (dentro de Row solo se resizea horizontalmente) |

### 2.4 Item dentro de Column

| Propiedad | Valor |
|-----------|-------|
| **Ancho** | 100% del ancho de la Column padre (stretch, no resizable en X) |
| **Alto** | resizable en Y, en multiples de `GRID_ROW_STEP_PX` |
| **Default alto** | `defaultH * GRID_ROW_STEP_PX` |
| **Min alto** | `minH * GRID_ROW_STEP_PX` |
| **Max alto** | espacio restante en la Column (alto del Row - suma de hermanos) |
| **resizeAxis** | `'y'` |

### 2.5 Empties (EmptyRow, EmptyItemSlot, EmptyColumn)

| Propiedad | Valor |
|-----------|-------|
| **Resizable** | **NO** |
| **Comportamiento** | tamano fijo minimo (6px); cuando es el ultimo slot y hay espacio libre, absorbe el espacio restante |

---

## 3. EmptyItemSlot: absorber espacio restante

Cuando la suma de anchos de los hijos de un Row es menor que 24 steps, el **EmptyItemSlot final** (el trailing con `fillContainer`) absorbe el espacio sobrante. Esto ya existe parcialmente (usa `flex-1`), pero con el sistema de steps hay que coordinarlo:

```
Row (24 steps, alto = 3v)
+--------------+----------------------------+
| Item A (10)  | EmptyItemSlot (14 restantes)|
| stretch alto | stretch alto                |
|              |                             |
+--------------+----------------------------+
```

- Los items con ancho explicito en steps usan `width` fijo en px (calculado: `steps * stepH`).
- El EmptyItemSlot final **no tiene width explicito**: usa `flex: 1` para llenar lo que queda.
- Los EmptyItemSlot **intermedios** (entre items) siguen siendo finos (6px, `shrink-0`).

Mismo concepto para Column: si la suma de altos de hijos < alto del Row, el EmptyItemSlot final vertical absorbe el espacio restante con `flex: 1`.

---

## 4. Modelo de datos

### 4.1 Tamanos en el store

Agregar al store un mapa de tamanos por nodo:

```typescript
/** Tamano de un nodo en unidades de grilla (steps). */
interface GridNodeSize {
  /** Ancho en steps horizontales (hijos de Row). Rango: minW..maxW del config. */
  widthSteps?: number
  /** Alto en steps verticales (Rows, hijos de Column). */
  heightSteps?: number
}

// En DashboardState:
gridNodeSizes: Record<string, GridNodeSize>

// Accion:
setNodeSize: (id: string, size: Partial<GridNodeSize>) => void
```

### 4.2 Defaults desde widgetConfig

Al crear un nodo (desde catalogo), se inicializa `gridNodeSizes[id]` con los valores del config:

- **Item en Row**: `{ widthSteps: WIDGET_CONFIGS[type].defaultW }` (alto lo hereda del Row).
- **Item en Column**: `{ heightSteps: WIDGET_CONFIGS[type].defaultH }` (ancho lo hereda de la Column).
- **Row**: `{ heightSteps: DESIGN_WIDGET_CONFIGS.row.defaultH }`.
- **Column en Row**: `{ widthSteps: DESIGN_WIDGET_CONFIGS.column.defaultW }`.

Si al crear un item su `defaultW` no cabe (espacio restante < defaultW), arrojar mensaje en consola de que no entra, luego lo vinculamos con toasts.

### 4.3 Conversion steps -> px

```typescript
function stepsToWidthPx(steps: number, mainGridWidth: number): number {
  return (steps / GRID_COLUMNS) * mainGridWidth
}

function stepsToHeightPx(steps: number): number {
  return steps * GRID_ROW_STEP_PX
}
```

### 4.4 Snapshot de edicion

`EditModeSnapshot` ya incluye `gridItems` y `gridRowOrder`. Agregar `gridNodeSizes` para que al cancelar edicion se restauren los tamanos.

Si no se encuentra en modo edicion no se puede editar la estructura del dashboard y los empty no son visibles, colapsandose o ocultandose con d-none
---

## 5. Integracion con widgetConfig existente

`widgetConfig.ts` ya tiene la infraestructura perfecta. Los campos `minW`, `minH`, `defaultW`, `defaultH` se reinterpretan como **steps de la grilla**:

| Campo | Significado actual (react-grid-layout) | Significado nuevo (step-based) |
|-------|---------------------------------------|-------------------------------|
| `defaultW` | columnas rgl | steps horizontales (de 24) |
| `defaultH` | filas rgl | steps verticales |
| `minW` | min columnas rgl | min steps horizontales |
| `minH` | min filas rgl | min steps verticales |
| `isResizable` | habilitar resize | habilitar resize (igual) |
| `resizeAxis` | eje de resize | eje de resize (igual) |

Los valores actuales ya estan en rangos razonables para 24 columnas:
- `column.defaultW = 4` -> 4/24 = 16.7% del ancho. OK.
- `area.defaultW = 6` -> 6/24 = 25%. OK.
- `table.defaultW = 8` -> 8/24 = 33.3%. OK.
- `row.defaultH = 3` -> 3 * GRID_ROW_STEP_PX (60px con step 20). Razonable como minimo; podria necesitar ajuste.

**Nota sobre `resizeAxis` segun contexto**: el eje de resize **depende de donde esta el nodo**, no solo del config:
- Un `column` en un Row se resizea en `'x'` (dentro de Row, eje horizontal).
- Un item en un Row se resizea en `'x'`.
- Un item en una Column se resizea en `'y'`.
- Un Row se resizea en `'y'`.

Por lo tanto, el `resizeAxis` del config se puede usar como **capacidad** del widget, pero el **eje efectivo** lo determina el contexto (padre). El motor de render ya sabe si el padre es Row o Column.

---

## 6. Integracion con el motor de render

### 6.1 renderNode

`renderNode` ya recibe `orientation` (del padre). El eje de resize se deriva:

```typescript
// Dentro de renderNode
const effectiveAxis: ResizeAxis =
  orientation === 'row' ? 'x' :    // hijo de Row -> resize horizontal
  orientation === 'column' ? 'y' : // hijo de Column -> resize vertical
  'none'
```

El wrapper `ResizableNode` envuelve el nodo concreto:

```
renderNode({ id, containerId, index, items, orientation })
  -> kind === 'widget'
       -> <ResizableNode id axis={effectiveAxis} ...><Item .../></ResizableNode>
  -> kind === 'column'
       -> <ResizableNode id axis={effectiveAxis} ...><Column>...hijos...</Column></ResizableNode>
```

### 6.2 GridContent (main-grid.tsx)

Para Rows, el resize se aplica en `GridContent`:

```
<ResizableNode id={rowId} axis="y" ...>
  <Row id={rowId} ...>{...hijos...}</Row>
</ResizableNode>
```

### 6.3 ResizableNode (componente nuevo)

```typescript
interface ResizableNodeProps {
  id: string
  axis: ResizeAxis           // 'x' | 'y' | 'both' | 'none'
  widthPx: number            // ancho actual en px
  heightPx: number           // alto actual en px
  gridStepPx: [number, number]  // [stepX_px, stepY_px] para snap
  minConstraints?: [number, number]
  maxConstraints?: [number, number]
  isEditMode: boolean        // solo resizable en modo edicion
  onResizeStop: (id: string, newSize: { width: number; height: number }) => void
  children: ReactNode
}
```

- Usa `<ResizableBox>` de `react-resizable`.
- Pasa `draggableOpts={{ grid: gridStepPx }}` para snap a steps.
- Pasa `axis` para restringir eje.
- Si `!isEditMode` o `axis === 'none'`, no renderiza `ResizableBox` (solo el children directo).
- En `onResizeStop`, convierte px de vuelta a steps y llama `setNodeSize(id, ...)`.
- Usa un **handle custom** (ver seccion 6.5).

### 6.5 Handle custom de resize

El handle de resize es un **componente custom** que se pasa via la prop `handle` de `ResizableBox`. Inicialmente se usa un estilo **rojo notorio** para identificar facilmente desde donde se hace el resize; luego se refinara la visual.

`react-resizable` pasa al handle las props `handleAxis` (eje: `'s'`, `'e'`, `'se'`, etc.) y requiere que el componente acepte un `ref` (forwardRef). Referencia: `demo/react-resizable-demo.js` lineas 26-35 y 105-112.

```typescript
import React from 'react'

/**
 * Handle custom para resize. Recibe handleAxis de react-resizable
 * y se posiciona segun el eje (borde derecho para 'e', inferior para 's', esquina para 'se').
 * Estilo rojo temporal para facil identificacion durante desarrollo.
 */
const ResizeHandle = React.forwardRef<HTMLDivElement, { handleAxis?: string }>(
  ({ handleAxis, ...rest }, ref) => (
    <div
      ref={ref}
      className={`resize-handle resize-handle-${handleAxis}`}
      {...rest}
      style={{
        position: 'absolute',
        background: 'red',
        zIndex: 10,
        // Posicion segun eje
        ...(handleAxis === 'e' && {
          right: 0, top: 0, width: 6, height: '100%', cursor: 'ew-resize',
        }),
        ...(handleAxis === 's' && {
          bottom: 0, left: 0, height: 6, width: '100%', cursor: 'ns-resize',
        }),
        ...(handleAxis === 'se' && {
          right: 0, bottom: 0, width: 12, height: 12, cursor: 'nwse-resize',
        }),
      }}
    />
  )
)
```

Uso en `ResizableNode`:

```tsx
<ResizableBox
  width={widthPx}
  height={heightPx}
  axis={axis}
  draggableOpts={{ grid: gridStepPx }}
  handle={<ResizeHandle />}
  handleSize={[8, 8]}
  minConstraints={minConstraints}
  maxConstraints={maxConstraints}
  onResizeStop={handleResizeStop}
>
  {children}
</ResizableBox>
```

El handle se muestra segun el eje efectivo:
- `axis='x'` -> handle en borde derecho (`'e'`), franja vertical roja de 6px.
- `axis='y'` -> handle en borde inferior (`'s'`), franja horizontal roja de 6px.
- `axis='both'` -> handle en esquina inferior-derecha (`'se'`), cuadrado rojo de 12x12px.

**Nota**: el estilo rojo es temporal. Una vez validado el comportamiento se reemplazara por un handle sutil (p. ej. linea gris con dots, visible solo en hover o en modo edicion).

### 6.4 Hook useMainGridWidth

Para calcular `stepH` se necesita medir el ancho del main-grid:

```typescript
function useMainGridWidth(): { width: number; stepH: number } {
  // ref + ResizeObserver sobre el contenedor del grid
  // stepH = width / GRID_COLUMNS
}
```

Se coloca en `GridContent` y se pasa via context o props a `renderNode` / `ResizableNode`.

---

## 7. Interaccion con DnD

### 7.1 Handles separados

- **Drag**: se activa desde un **grip handle** (icono dedicado), no desde todo el elemento. Esto se alinea con Fase 5 (controles mover/borrar).
- **Resize**: se activa desde el **borde/handle** de `ResizableBox` (esquina o borde segun eje).

Mientras no se implemente Fase 5 (grip handle), el drag sigue usando todo el elemento como handle. Esto puede causar conflicto con el resize handle en la esquina. Opciones:
- **Opcion A**: implementar grip handle junto con resize (adelantar parte de Fase 5).
- **Opcion B**: que el resize handle tenga `stopPropagation` para que no dispare el drag. `react-resizable` ya lo hace internamente (su handle captura el mousedown).

**Recomendacion**: Opcion B primero (verificar que react-resizable maneja la propagacion), y Fase 5 despues.

### 7.2 Empties no interfieren

- EmptyItemSlot con `fillContainer` absorbe espacio restante via `flex: 1`, sin width/height explicito.
- EmptyItemSlot intermedios (6px) usan `shrink-0`: no se comprimen al redimensionar hermanos.
- Al redimensionar un item, el EmptyItemSlot final se ajusta automaticamente (flex).
- No hay overflow: la suma de anchos de items nunca puede exceder 24 steps (validacion en `onResizeStop` y en `setNodeSize`).

---

## 8. Restricciones y validaciones

### 8.1 Al redimensionar

- **Max horizontal**: un item no puede crecer mas alla del espacio libre en el Row.
  `maxSteps = GRID_COLUMNS - sumaStepsHermanos`.
- **Min horizontal**: `minW` del config (en steps).
- **Max vertical (item en Column)**: alto restante en la Column (alto del Row padre - suma de altos de hermanos).
- **Min vertical**: `minH` del config (en steps verticales).

### 8.2 Al crear desde catalogo

- Si `defaultW > espacioRestante`, usar `Math.max(minW, espacioRestante)`.
- Si `minW > espacioRestante`, no permitir el drop (validar en `addWidgetFromCatalog` o en `handleDragEnd`).

### 8.3 Consistencia

- `setNodeSize` valida que el nuevo tamano no rompa la suma (no exceda 24 en Row, no exceda alto del Row en Column).
- Si un hermano se redimensiona y comprime el espacio de otro por debajo de su `minW`, no aplicar el resize.

---

## 9. Dependencias con otras fases

| Dependencia | Fase | Estado | Impacto |
|-------------|------|--------|---------|
| Grip handle para drag | 5 | Pendiente | Evita conflicto drag/resize. Opcion B (stopPropagation) como workaround |
| Modo edicion | 6 | Pendiente | Resize solo activo en `isEditMode`. Sin Fase 6, resize siempre activo |
| Column funcional | 7 | Casi lista (falta #16) | Items en Column necesitan resize vertical |

---

## 10. Plan de implementacion

### Fase R1 -- Configuracion y store
1. [x] Crear `grid-structure/config.ts` con `GRID_COLUMNS` y `GRID_ROW_STEP_PX`.
2. [x] Agregar `gridNodeSizes: Record<string, GridNodeSize>` al store.
3. [x] Agregar accion `setNodeSize(id, size)` con validaciones.
4. [x] Incluir `gridNodeSizes` en `EditModeSnapshot`.
5. [x] Inicializar tamanos en `addWidgetFromCatalog` segun `WIDGET_CONFIGS[type]`.

### Fase R2 -- Componentes de resize
6. [x] Crear hook `useMainGridWidth` (ref + ResizeObserver -> stepH).
7. [x] Crear componente `ResizeHandle` (handle custom rojo temporal, forwardRef, posicion segun eje).
8. [x] Crear componente `ResizableNode` (wrapper con `ResizableBox`, snap, eje, min/max, usa `ResizeHandle`).
9. [ ] Verificar que el handle rojo se muestra correctamente segun el eje (e, s, se).

### Fase R3 -- Integracion con el motor
10. [x] Integrar `ResizableNode` en `renderNode` (items y columns con eje segun orientacion).
11. [x] Integrar `ResizableNode` en `GridContent` (rows con axis='y').
12. [x] Pasar `stepH` via context (`GridContext`) desde `GridContent` a `renderNode`.
13. [x] Items en Row: width explicito en px (steps * stepH), height stretch.
14. [x] Items en Column: height explicito en px (steps * stepV), width stretch.
15. [x] EmptyItemSlot final: `flex-1` absorbe espacio restante (sin cambios).

### Fase R4 -- Validaciones y UX
16. [ ] Validar max al redimensionar (no exceder espacio libre).
17. [ ] Validar min (no bajar de minW/minH del config).
18. [ ] Ajustar defaults al crear si no caben.
19. [ ] Solo habilitar resize en modo edicion (cuando Fase 6 este lista).
20. [ ] Refinar visual del handle (reemplazar rojo temporal por estilo sutil).

---

## 11. Ejemplo visual completo

```
main-grid (ancho = 1200px, GRID_COLUMNS = 24, stepH = 50px, stepV = 20px)

+----- Row-0 (alto = 5v = 100px) ----------------------------------+
| Item-A (10 steps = 500px)  | EmptyItemSlot (absorbe 700px)       |
| [handle resize ->]         | "Fila vacia"                       |
| stretch alto 100px         | stretch alto 100px                  |
+----------------------------------------------------------------- +

+----- Row-1 (alto = 8v = 160px) ----------------------------------+
| Item-B  | Column-C (6 steps = 300px)    | Item-D (10 steps)      |
| 8 steps | +---------------------------+ |                        |
| 400px   | | Item-C1 (alto 3v = 60px)  | | stretch alto 160px     |
|         | | stretch ancho 300px       | |                        |
|         | +---------------------------+ |                        |
|         | | Item-C2 (alto 2v = 40px)  | |                        |
|         | | stretch ancho 300px       | |                        |
|         | +---------------------------+ |                        |
|         | | EmptyItemSlot (3v = 60px) | |                        |
|         | +---------------------------+ |                        |
+-----------------------------------------------------------------+
```

## 12. Referencias

- **react-resizable**: `ResizableBox`, props `axis`, `draggableOpts.grid`, `minConstraints`, `maxConstraints`.
- **widgetConfig.ts**: `WIDGET_CONFIGS`, `IWidgetConfigBase` (minW, minH, defaultW, defaultH, isResizable, resizeAxis).
- **Motor de render**: `grid-structure/main/renderNode.tsx` (resolveKind, renderNode, orientation).
- **Store**: `useDashboardStore` (gridRowOrder, gridItems, gridNodeSizes, setNodeSize).
- **Demo referencia**: `demo/react-resizable-demo.js` linea 122 (snap con `draggableOpts.grid`), lineas 26-35 y 105-112 (handle custom con forwardRef).
