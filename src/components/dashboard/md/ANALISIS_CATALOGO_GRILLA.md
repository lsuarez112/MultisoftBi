# Análisis: Catálogo como proveedor de widgets arrastrables para la grilla

Objetivo: que **WidgetCatalog** sea la fuente de widgets (gráficos y elementos de diseño) que el usuario arrastra y suelta en la grilla principal para ir armando el dashboard, con reglas de negocio claras y una estructura de carpetas mantenible.

---

## 1. Estado actual

### 1.1 Catálogo (`catalog/`)

- **WidgetCatalog**: pestañas "Componentes" (gráficos/datos) y "Elementos de Diseño" (row, column, tabs, header, text, etc.). Usa **HTML5 DnD** (`draggable`, `onDragStart`, `dataTransfer.setData('text/plain', JSON.stringify({ type, title }))`).
- **WidgetCatalogCard**: card draggable por tipo; no usa @dnd-kit.
- **widgetCatalogData**: `COMPONENT_CATALOG` (area, line, bar, pie, table, kpi, demo) y `DESIGN_ELEMENTS_CATALOG` (row, column, tabs, header, text, divider, button, iframe). Tipos alineados con `WidgetType` del store.

### 1.2 Grilla (`grid-structure/`)

- **MainGrid** usa **@dnd-kit** (DragDropProvider, useDraggable en Row/Item, useDroppable en EmptyRow/EmptyItemSlot).
- **handleDragEnd** solo contempla fuentes que ya están en la grilla (`fromGroup` o `isContainer`). El comentario final dice: *"Futuro: source desde catálogo (sin fromGroup) → crear widget y asignar a target"*.
- Estado de la grilla: `gridRowOrder: string[]`, `gridItems: Record<string, string[]>` (por contenedor, lista de ids de ítems). Los ítems son **ids**; el tipo y metadata de cada widget viven en `useDashboardStore.widgets: DashboardWidget[]` (id, type, title, queryId, parentId).

### 1.3 Problema de integración

- El catálogo usa **HTML5 DnD** y la grilla **@dnd-kit**. Son sistemas distintos: un drop desde el catálogo sobre la grilla no dispara `handleDragEnd` de @dnd-kit. Para que sea eficiente y coherente, conviene **unificar en @dnd-kit**: las cards del catálogo deben ser **useDraggable** con un tipo identificable (p. ej. `catalog-widget`) y `data: { catalogType, label }`, y la grilla (EmptyRow, EmptyItemSlot) ya es droppable del mismo provider. Así un solo `handleDragEnd` resuelve tanto "mover dentro de la grilla" como "añadir desde el catálogo".

---

## 2. Reglas de negocio (resumen)

| # | Regla | Implicación técnica |
|---|--------|----------------------|
| 1 | Al arrastrar un elemento **que no es row** a la grilla principal, se crea **una row** que contiene solo ese elemento. | Ya existe lógica similar en handleDragEnd (widget/contenedor no-row en EmptyRow → `applyNewRowAt`). Para origen catálogo: crear widget en store, generar id, luego crear fila con ese id como único ítem. |
| 2 | En el futuro habrá un **listado de componentes** que son gráficos (puede haber varios del mismo tipo en el listado). **Cada componente de ese listado no se puede colocar más de una vez** en el dashboard. | Identificar cada entrada del catálogo de gráficos de forma unívoca (p. ej. id o key). Al soltar desde catálogo, si el componente es un gráfico: comprobar que ese componente (esa entrada del listado) no esté ya en el dashboard; si ya está, no crear y opcionalmente mostrar feedback ó bloquear la opción de arrastrar desde el catálogo. |
| 3 | **Row** no puede tener un **hijo directo** de tipo row (no row dentro de row). | En handleDragEnd: si target es un item-slot de un contenedor que es **row** y el source es un **row**, no insertar ahí; opciones: ignorar, o insertar en el row-slot del grid (reordenar). Validación equivalente al intentar insertar en item-slot de una row. |
| 4 | **Column** no puede tener un **hijo directo** de tipo column (no column dentro de column). | Igual que 3: si target es item-slot de un contenedor **column** y source es **column**, no insertar en ese slot; ignorar o tratar como drop en otro target válido. |
| 5 | Reorganizar archivos de `grid/` en una estructura de carpetas más clara. | Propuesta en la sección 6. |

---

## 3. Flujo deseado (catálogo → grilla)

1. Usuario arrastra una **card** del catálogo (gráfico o elemento de diseño).
2. El drag usa **@dnd-kit** con:
   - `type`: p. ej. `'catalog-widget'`.
   - `data`: `{ source: 'catalog', widgetType: WidgetType, label: string }` (y si hace falta `key` para unicidad de gráficos).
3. El usuario suelta sobre un **EmptyRow** o **EmptyItemSlot** de la grilla.
4. **handleDragEnd** recibe el evento; detecta `source: 'catalog'` (sin `fromGroup`).
5. Según reglas:
   - Se puede tener **más de un gráfico del mismo tipo** en el dashboard, pero **no el mismo gráfico** (misma entrada del catálogo, mismo `key`) dos veces. Para evitarlo: en la card del catálogo, usar la prop **`disabled`** de **useDraggable** (`boolean`; *Set to true to prevent the draggable element from being draggable*): si ese gráfico ya está en el dashboard, pasar `disabled={true}` y así el usuario no puede arrastrarlo de nuevo.
   - Si target es **item-slot** y el contenedor es row y el tipo del ítem es row → no insertar (regla 3). Análogo para column (regla 4).
   - Si target es **EmptyRow** (row-slot): crear una **nueva row** con un único ítem (el nuevo widget o contenedor), y si el origen es "no-row" (widget o column/tabs/…) ya se cumple regla 1.
6. **Creación en store**:
   - Llamar a algo como `addWidgetFromCatalog({ type, title, queryId? }, gridPosition: { rowIndex, itemIndex? })` que:
     - asigna `id`: los widgets de tipo **chart** (componentes que muestran datos) reciben el id desde el **backend**; para el resto (o como fallback) se puede generar uno local (p. ej. nanoid o `widget-${type}-${Date.now()}` y usar estos en caso de los widget de tipo elementos de diseño),
     - si es chart, comprueba "solo una vez",
     - añade a `widgets` y actualiza `gridRowOrder`/`gridItems` (nueva fila o inserción en contenedor existente) en una sola transacción.

Así, el catálogo es el **proveedor** de widgets arrastrables y la grilla el **consumidor**; la lógica de "crear row con un elemento" y "un gráfico por tipo" queda centralizada en el store + handleDragEnd.

---

## 4. Cambios técnicos sugeridos (orden lógico)

### 4.1 Unificar DnD: catálogo con @dnd-kit

- Envolver **Dashboard** (o la zona catálogo + grilla) en un **único** `DragDropProvider` de @dnd-kit (la grilla ya lo tiene; podría subir al Dashboard para que incluya también el panel del catálogo).
- **WidgetCatalogCard** (o un wrapper por ítem): usar **useDraggable** con:
  - `id`: p. ej. `catalog-${item.key}` o `catalog-${item.type}-${item.key}`. Para **charts** (widgets que muestran datos), `item.key` es un **id único que vendrá del backend** cuando se carguen los componentes del catálogo (el endpoint aún no está); así el id del draggable es estable y permite aplicar la regla de "no duplicar" por componente.
  - `type`: `'catalog-widget'`.
  - `data`: `{ source: 'catalog', widgetType: item.type, label: item.label, key: item.key }`.
  - **`disabled`** (`boolean`): para **charts**, si ese gráfico (mismo `key`) ya está en el dashboard, pasar `disabled={true}` para que no se pueda arrastrar de nuevo (*Set to true to prevent the draggable element from being draggable*).
- **Mantener** los elementos actuales de **WidgetCatalog** (tabs, cards, búsqueda, etc.) pero aplicar la lógica de @dnd-kit en lugar del DnD nativo:
  - En cada card (o en un wrapper por ítem): usar **useDraggable** y asignar el `ref` al elemento que se arrastra (p. ej. el botón/card).
  - Usar **DragOverlay** para la vista que se muestra **mientras se arrastra**: así se define un contenido custom (label, icono, badge) sin depender de `applyBadgeDragImage` del HTML5 DnD. Las animaciones de drop (resaltado de EmptyRow/EmptyItemSlot) se mantienen durante el arrastre para no cortar el feedback con el usuario. **Al soltar**, si el drop viola las reglas de negocio (sección 2, reglas 2-5), no aplicar el drop y mostrar feedback de "prohibido" (p. ej. icono en overlay o toaster).
  - Ejemplo de patrón a seguir:

    ```tsx
    import { useDraggable, DragOverlay } from '@dnd-kit/react';

    function DraggableCard({ id, item }) {
      const { ref } = useDraggable({ id, data: { source: 'catalog', ... } });

      return (
        <>
          <button ref={ref}>...contenido del card (label, icon)...</button>
          <DragOverlay>
            <div>Vista que se renderiza mientras se arrastra (badge, label, etc.)</div>
          </DragOverlay>
        </>
      );
    }
    ```

  - Quitar `draggable`, `onDragStart` y `applyBadgeDragImage` nativos del Card; el preview lo cubre **DragOverlay**.

### 4.2 Origen de los elementos y handleDragEnd

**Todos los elementos** de la grilla se obtienen de una de dos fuentes: **(1)** el **catalogo** (cuando el usuario arrastra y suelta desde el catalogo), o **(2)** cuando se **importa una grilla** y se arma el dashboard completo porque existe una guardada y se **provee desde el backend**. La logica de handleDragEnd y del store debe contemplar el origen "catalogo"; la carga desde backend es un flujo distinto (p. ej. al montar la vista o al restaurar un dashboard guardado).

- **Al soltar (feedback visual)**: no cortar el flujo de arrastrar y soltar durante el drag: las animaciones y el resaltado de los slots (EmptyRow/EmptyItemSlot) se mantienen para no romper el feedback con el usuario mientras arma el dashboard. La validacion de las reglas de la seccion 2 (reglas 2-5) se aplica **cuando el usuario suelta** el elemento: si el drop viola alguna regla, **no aplicar el drop** y mostrar feedback de "prohibido" en ese momento (p. ej. icono de prohibido usando DragOverlay de '@dnd-kit/react', toaster o mensaje breve), sin interferir con la experiencia de arrastre.
- En **handleDragEnd**, despues de las ramas actuales, anadir rama **para origen catalogo** (arrastre desde catalogo; el origen "backend" se resuelve al importar/cargar la grilla guardada):
  - Si `!fromGroup` y `source.data.source === 'catalog'` (o tipo `'catalog-widget'` + data):
    - Leer `widgetType`, `label`, `key` del source.
    - Si target es **row-slot** (`parseRowSlotIndex`): crear nueva row con un unico item (nuevo widget).
    - Si target es **item-slot** (`parseItemSlotTarget`): validar reglas 3 y 4; si OK, insertar nuevo widget en ese contenedor en el indice dado.
- **handleDragEnd** no debe llamar directamente a `addWidget` del store si el contrato actual solo recibe `setGridStructure`. Hace falta una **unica operacion atomica "crear widget + setGridStructure"**: asi se usa al soltar desde catalogo y tambien al **recrear la estructura** cuando se importa/carga una grilla guardada desde el backend. Opciones:
  - **A)** Pasar un callback adicional, p. ej. `onAddFromCatalog: (payload, target) => void`, que el Dashboard conecta con el store y que hace "crear widget + setGridStructure" en un solo paso.
  - **B)** Ampliar **GridDndSetters** (o el objeto que se pasa a handleDragEnd) con algo como `addWidgetFromCatalog(payload, target)` que el store implementa. handleDragEnd solo llama a esa funcion cuando el origen es catalogo. Esa misma funcion (o una variante "addWidgetAndUpdateGrid") puede reutilizarse en el flujo de carga desde backend para reconstruir la grilla.

Recomendacion: **B)** para mantener toda la logica de "que hacer al soltar" en handleDragEnd y la de "como se crea el widget y se actualiza la grilla" en el store (o en un servicio usado por el store). En ambos casos, la operacion atomica es la que permite recrear la estructura desde catalogo y desde backend.

### 4.3 Regla "cada grafico del listado solo una vez"

- En el store (o en la funcion que crea el widget desde catalogo):
  - Identificar los widgets que son **graficos** (componentes que muestran datos) por tipo o por categoria; puede haber **varios del mismo tipo** en el catalogo (p. ej. varios line, varios bar), pero **cada grafico es unico** por su `key` (id que viene del backend).
  - Antes de crear, si el origen es un grafico (chart): comprobar que **ese grafico** (ese `key`) **no este ya** en el dashboard, p. ej. `widgets.some(w => w.id === key)` o `widgets.some(w => w.catalogKey === key)`. Si ya existe, no crear y devolver error o flag para mostrar feedback al usuario (y en la card del catalogo usar `disabled` en useDraggable como en 4.1).

### 4.4 Reglas "row no hijo de row" y "column no hija de column"

- En **handleDragEnd**, cuando el target es un **item-slot**:
  - Obtener el `containerId` del slot. Determinar si ese contenedor es una **row** o una **column** (hoy la grilla tiene rowOrder y items; los ids de contenedor son de filas; si mas adelante hay columnas, tendras algo como `columnOrder` por fila o un mapa contenedor -> tipo).
  - Si el source es **row** (desde grilla o desde catalogo con type 'row') y el contenedor es **row**, no insertar en ese item-slot (o redirigir al row-slot mas cercano).
  - Si el source es **column** y el contenedor es **column**, igual: no insertar.
- Para "elemento que contiene una row" (regla 3): se refiere a que una **column** si puede tener una row como hijo (si el modelo lo permite en el futuro). La restriccion es solo "row no contiene row" y "column no contiene column".

---

## 5. Modelo de datos (resumen)

- **widgets**: `DashboardWidget[]` (id, type, title, queryId, parentId). Cada item de la grilla es un `id` que existe en `widgets`.
- **gridRowOrder**: ids de contenedores tipo "fila" en el nivel superior.
- **gridItems**: `Record<containerId, string[]>` -- por cada contenedor (row/column), lista ordenada de ids de widgets/contenedores hijos.
- Para soportar "column dentro de row" existe el componente **Column** (`grid-structure/design/Column.tsx`): layout vertical (flex-col). Los slots entre items dentro de una columna usan **EmptyItemSlot** con **`orientation="column"`** (estilo columna: alto pequeno, ancho completo). El modelo de datos trata algunos ids en `gridItems[rowId]` como columnas: si el id es clave en `gridItems` -> contenedor (column); si no -> widget.

Hoy con "rows, columns y widgets" basta: al soltar desde catalogo un **row** o **column**, se crean como contenedores y se insertan en la grilla; las reglas 3 y 4 solo prohiben anidar row->row y column->column.

---

## 6. Estructura de carpetas: estado actual y propuesta (Opcion A)

Objetivo: separar **catalogo** (origen del drag), **grilla** (grid-structure + layout) y **utilidades**, integrando con lo que ya existe en **grid-structure**.

### Estado actual

**`dashboard/grid-structure/`** (grilla @dnd-kit; ya usada por Dashboard):

- **`main/`** -- MainGrid (grilla principal con DragDropProvider), renderNode (motor de render recursivo).
- **`design/`** -- Row, Column, EmptyRow, EmptyColumn, EmptyItemSlot.
- **`events/`** -- handleDragEnd, handleBeforeDragStart, handleDragStart, handleDragMove, handleDragOver.
- **`types/`** -- slots, ids, constantes DnD.

**`dashboard/catalog/`** (catalogo de widgets, origen del drag):

- WidgetCatalog, ChartCard, DesignElementCard, WidgetCard, DesignElementCatalogCard, CatalogDragOverlay, widgetCatalogData, badgeDragImage, index.

**`dashboard/layout/`** (area principal: cubierta vacia + presentacion de widgets):

- EmptyDashboardCover, WidgetContainer, WidgetRenderer, DashboardGrid, index.

### Propuesta adoptada: Opcion A (catalog/ hermana de layout/ y grid-structure/)

```
src/components/dashboard/
  catalog/                     # Catalogo de widgets (origen del drag)
    index.ts
    WidgetCatalog.tsx
    cards/
      ChartCard.tsx
      DesignElementCard.tsx
      WidgetCard.tsx
    DesignElementCatalogCard.tsx
    CatalogDragOverlay.tsx
    widgetCatalogData.ts
    badgeDragImage.tsx

  layout/                      # Area principal: cubierta vacia + presentacion de widgets
    index.ts
    EmptyDashboardCover.tsx
    WidgetContainer.tsx
    WidgetRenderer.tsx
    DashboardGrid.tsx

  grid-structure/              # Estructura de la grilla DnD
    main/
      main-grid.tsx            # MainGrid + GridContent
      renderNode.tsx           # Motor de render recursivo (resolveKind, renderNode)
    design/                    # Componentes de layout (Row, Column, placeholders)
      Row.tsx
      Column.tsx
      emptys/
        EmptyRow.tsx
        EmptyColumn.tsx
        EmptyItemSlot.tsx
      index.ts
    events/                    # Handlers DnD
    types/                     # Tipos, parsers, constantes
    index.ts
```

*(Se adopto Opcion A.)*

---

## 7. Plan de accion (checklist de implementacion)

**Fase 1 -- Estructura de carpetas (Opcion A)** ✅
1. [x] Crear **`dashboard/catalog/`** y mover: WidgetCatalog, cards, widgetCatalogData, badgeDragImage. Anadir index.ts. Actualizar imports.
2. [x] Dejar en **`dashboard/layout/`** (renombrar desde grid/): EmptyDashboardCover, WidgetContainer, WidgetRenderer; index.ts.
3. [x] **grid-structure/** sin mover; solo ampliar en fases siguientes.

**Fase 2 -- Unificar DnD** ✅
4. [x] Un solo **DragDropProvider** (catalogo + grilla). Cards con **useDraggable**, DragOverlay, **disabled** para charts ya colocados (regla 2). Quitar DnD nativo del catalogo.

**Fase 3 -- handleDragEnd y store** (parcial)
5. [x] Extender **handleDragEnd** para `source === 'catalog'`: nueva row o insercion en item-slot.
6. [x] Contrato **addWidgetFromCatalog** (crear widget + actualizar grid), reutilizable desde catalogo y desde backend.
7. [ ] Graficos: comprobar por **key** que no este ya en el dashboard al momento del drop; si ya esta, no crear + feedback "prohibido", sin cortar animaciones.

**Fase 4 -- Backend y pruebas**
8. [ ] Carga de grilla guardada desde backend usando la misma operacion atomica.
9. [ ] Pruebas: catalogo -> grilla vacia; grafico duplicado; reglas 3 y 4 (row/column).

**Fase 5 -- Controles de fila/item (UX de edicion)**
10. [ ] Anadir controles de **mover** y **borrar** para filas (`Row`) e items/contenedores dentro de la grilla.
    - Los controles se muestran como **iconos flotantes** dentro del elemento, visibles solo al hacer **hover** sobre la fila o el item/contenedor.
    - **Mover desde un punto especifico**: icono/handle dedicado (p. ej. "grip") que actua como zona de drag en lugar de toda la card/fila.
    - **Borrar componente**: icono de eliminar que dispara la accion de borrado (`removeWidget` o equivalente para contenedores).

**Fase 6 -- Modo edicion y placeholders (prioridad alta)**
11. [ ] Ligar toda la capacidad de **editar posiciones del tablero** al flag de **modo edicion** (`isEditMode` del store).
    - Solo cuando `isEditMode === true` deben estar activos los slots droppables (`EmptyRow`, `EmptyItemSlot`, `EmptyColumn`) y los draggables de la grilla.
    - En modo **no edicion**, los placeholders se ocultan o se vuelven no interactivos: no debe poderse rearrastrar filas/items, ni ver los espacios vacios de DnD.
    - Los elementos visuales que indican espacios vacios (`Fila vacia` / `Columna vacia`) y los controles de mover/borrar se muestran unicamente en modo edicion.

**Fase 7 -- Contenedor Column dentro de Row (diseno vertical)** ✅
12. [x] Tratar **`column`** como un contenedor de diseno aceptado dentro de una **`Row`**:
    - En el catalogo, el item "Columna" existe como elemento de diseno (`widgetType: 'column'`).
    - Al soltar una columna sobre un `EmptyItemSlot` de una fila, se crea un **contenedor `Column`** dentro de esa `Row`.
13. [x] Modelo de datos para columnas:
    - Se reutiliza `gridItems: Record<containerId, string[]>` para que tanto filas como columnas sean **contenedores**:
      - `gridItems[rowId]` = ids de hijos de la fila (pueden ser widgets o columnas).
      - `gridItems[columnId]` = ids de hijos dentro de esa columna (widgets).
    - Se inicializa `gridItems[columnId] = []` al crear una columna.
14. [x] Render de `Column` en la grilla:
    - El motor de render (`renderNode.tsx`) distingue widget vs column via `resolveKind` y renderiza `Column` con placeholders + hijos recursivos.
    - `GridContent` invoca `renderNode` por cada hijo de la fila; la semantica se mantiene: filas agrupan horizontalmente, columnas verticalmente.
15. [x] DnD para columnas desde catalogo:
    - En `addWidgetFromCatalog`, caso `widgetType === 'column'`:
      - Permite drop en `row-slot` (crea fila con una columna vacia) y en `item-slot` de una `Row` (inserta columna en la fila).
      - Crea `columnId`, lo inserta en `gridItems[rowId]` e inicializa `gridItems[columnId] = []`.
      - No crea `DashboardWidget` asociado (es un contenedor puro de layout).
    - Regla de negocio: previene "column dentro de column" (regla 4) tambien desde catalogo.
16. [ ] DnD para columnas existentes (mover/ordenar):
    - `Column` ya es draggable (`type: 'column'`, `data: { type: 'container' }`).
    - Completar en `handleDragEnd` las ramas necesarias para:
      - Reordenar columnas dentro de la misma fila.
      - Mover una columna entre filas.
    - Respetar siempre la regla 4: no permitir que una columna tenga como hijo directo otra columna.

**Motor de render** ✅
- Modulo en **`grid-structure/main/renderNode.tsx`**: exporta `resolveKind(id, items)` (devuelve `'widget' | 'column'`) y **`renderNode(opts)`** que renderiza un nodo de forma recursiva (widget -> `Item`; column -> `Column` + placeholders + `renderNode` por cada hijo). Usa un `Record<GridNodeKind, () => ReactNode>` para despachar por tipo.
- `GridContent` en `main-grid.tsx` se limita a los placeholders de fila (EmptyRow, EmptyItemSlot orientation row) e invoca **`renderNode`** por cada hijo de la fila; la logica de "contenedor vs widget" y contenedores anidados vive en el motor.
- Para anadir nuevos tipos de contenedor (p. ej. Tabs): extender el tipo `GridNodeKind`, la resolucion en `resolveKind` (o un mapa id->kind) y una nueva entrada en el objeto `byKind` de `renderNode`.

---

## 8. Pendientes globales

| # | Fase | Item | Descripcion |
|---|------|------|-------------|
| 1 | 3 | 7 | Validacion unicidad por `key` al soltar grafico + feedback "prohibido" |
| 2 | 4 | 8 | Carga de grilla guardada desde backend (operacion atomica) |
| 3 | 4 | 9 | Pruebas: catalogo -> grilla vacia, grafico duplicado, reglas 3/4 |
| 4 | 5 | 10 | Controles de mover (grip handle) y borrar (icono) en Row/Item/Column |
| 5 | 6 | 11 | Condicionar placeholders y draggables a `isEditMode` del store |
| 6 | 7 | 16 | Reordenar/mover columnas existentes en `handleDragEnd` |
| 7 | R | -- | Sistema de resize por bloques (ver `ANALISIS_RESIZE_GRILLA.md`) |

---

## 9. Referencias rapidas

- **Tipos de graficos** (solo una vez): `widgetConfig` -- `ChartWidgetType`: table, line, area, bar, pie, kpi, demo.
- **Store**: `useDashboardStore` -- `widgets`, `gridRowOrder`, `gridItems`, `setGridStructure`, `addWidgetFromCatalog`.
- **Handler**: `grid-structure/events/handleDragEnd.ts` -- ramas para grilla interna y origen catalogo.
- **Motor de render**: `grid-structure/main/renderNode.tsx` -- `resolveKind`, `renderNode` (recursivo, `byKind`).
- **DraggableData**: `type: 'container'` | `type: 'widget', containerId`. Catalogo: `source: 'catalog', widgetType, label, key`.
