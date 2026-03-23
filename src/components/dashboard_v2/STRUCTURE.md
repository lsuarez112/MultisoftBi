# Estructura de `dashboard_v2`

Base de rutas: `src/components/dashboard_v2/`

Total de archivos detectados: **47**

## Árbol de carpetas

```text
dashboard_v2/
├─ catalog/
│  ├─ cards/
│  │  ├─ ChartCard.tsx
│  │  ├─ DesignElementCard.tsx
│  │  └─ WidgetCard.tsx
│  ├─ catalog.tsx
│  ├─ data.ts
│  ├─ index.ts
│  ├─ types.ts
│  └─ useTypes.ts
├─ grid/
│  ├─ charts/
│  │  ├─ area.tsx
│  │  ├─ bar.tsx
│  │  ├─ index.ts
│  │  ├─ kpi.tsx
│  │  ├─ line.tsx
│  │  ├─ pie.tsx
│  │  └─ table.tsx
│  ├─ design/
│  │  ├─ button.tsx
│  │  ├─ column.tsx
│  │  ├─ divider.tsx
│  │  ├─ header.tsx
│  │  ├─ iframe.tsx
│  │  ├─ index.ts
│  │  ├─ row-rgl-test.tsx
│  │  ├─ row.tsx
│  │  ├─ tabs.tsx
│  │  └─ text.tsx
│  ├─ events/
│  │  ├─ containers/
│  │  │  ├─ createOnContainerDrop.ts
│  │  │  ├─ createOnContainerDropDragOver.ts
│  │  │  ├─ createOnContainerItemDragStop.ts
│  │  │  ├─ createOnContainerLayoutChange.ts
│  │  │  ├─ getWidgetDropData.ts
│  │  │  ├─ onContainerDragEnter.ts
│  │  │  ├─ onContainerDragLeave.ts
│  │  │  └─ onContainerDragOver.ts
│  │  ├─ createOnMainGridDrop.ts
│  │  ├─ createOnMainGridItemMouseEnter.ts
│  │  ├─ onMainGridDragEnter.ts
│  │  ├─ onMainGridDragOver.ts
│  │  └─ onMainGridDropDragOver.ts
│  ├─ handlers/
│  │  ├─ ResizeHandlers.tsx
│  │  └─ WidgetHandlers.tsx
│  └─ main/
│     ├─ buildWidgetCard.tsx
│     ├─ main-grid.tsx
│     └─ useContainerWidth.ts
├─ layout/
│  ├─ actions.tsx
│  ├─ cover.tsx
│  └─ loader.tsx
└─ modals/
   └─ modals.tsx
```

## Resumen breve por archivo

| Archivo | Resumen |
|---|---|
| `catalog/cards/ChartCard.tsx` | Wrapper de `WidgetCatalogCard` para widgets de tipo chart con soporte `disabled`. |
| `catalog/cards/DesignElementCard.tsx` | Wrapper de `WidgetCatalogCard` para elementos de diseño/layout. |
| `catalog/cards/WidgetCard.tsx` | Card draggable del catálogo; setea `dataTransfer`, tamaño de drop y estado de drag en store. |
| `catalog/catalog.tsx` | Catálogo con tabs (componentes/diseño), buscador y reglas de habilitación por tipo. |
| `catalog/data.ts` | Registro de widgets (`WIDGET_REGISTRY`) con metadatos de UI y dimensiones. |
| `catalog/index.ts` | Barril de exports del módulo `catalog`. |
| `catalog/types.ts` | Tipos principales (`WidgetType`, `WidgetKind`, `WidgetDefinition`) y props de cards. |
| `catalog/useTypes.ts` | Helpers para obtener definición/dimensiones de widget con validación. |
| `grid/charts/area.tsx` | Card demo para gráfico de área con handlers en modo edición. |
| `grid/charts/bar.tsx` | Card demo para gráfico de barras con estilo placeholder. |
| `grid/charts/index.ts` | Barril de exports de charts. |
| `grid/charts/kpi.tsx` | Card demo para KPI. |
| `grid/charts/line.tsx` | Card demo para gráfico de líneas. |
| `grid/charts/pie.tsx` | Card demo para gráfico pie/torta. |
| `grid/charts/table.tsx` | Card demo para widget de tabla. |
| `grid/design/button.tsx` | Card demo de elemento de diseño tipo botón. |
| `grid/design/column.tsx` | Card demo de contenedor columna. |
| `grid/design/divider.tsx` | Card demo de separador de layout. |
| `grid/design/header.tsx` | Card demo de encabezado. |
| `grid/design/iframe.tsx` | Card demo de iFrame embebido (placeholder). |
| `grid/design/index.ts` | Barril de exports de elementos de diseño. |
| `grid/design/row-rgl-test.tsx` | Contenedor de prueba con nested RGL y lógica de drop/movimiento entre grid padre e interno. |
| `grid/design/row.tsx` | Card demo de fila (`row`) para layout. |
| `grid/design/tabs.tsx` | Card demo de contenedor tipo tabs. |
| `grid/design/text.tsx` | Card demo de bloque de texto. |
| `grid/events/containers/createOnContainerDrop.ts` | Factory de `onDrop` para contenedores, acepta `CHART` y parsea metadata del drag. |
| `grid/events/containers/createOnContainerDropDragOver.ts` | Factory de `onDropDragOver` para feedback visual del contenedor activo. |
| `grid/events/containers/createOnContainerItemDragStop.ts` | Factory de `onDragStop` que detecta salida del contenedor y mueve al main-grid. |
| `grid/events/containers/createOnContainerLayoutChange.ts` | Factory para persistir cambios de layout interno en store. |
| `grid/events/containers/getWidgetDropData.ts` | Normaliza extracción de `widgetKind/widgetKey` desde `dataTransfer`. |
| `grid/events/containers/onContainerDragEnter.ts` | Handler `dragEnter` de contenedor. |
| `grid/events/containers/onContainerDragLeave.ts` | Handler `dragLeave` con limpieza de feedback visual. |
| `grid/events/containers/onContainerDragOver.ts` | Handler `dragOver` de contenedor con feedback y logging. |
| `grid/events/createOnMainGridDrop.ts` | Factory de `onDrop` para main-grid, con logging y delegación. |
| `grid/events/createOnMainGridItemMouseEnter.ts` | Factory de `onMouseEnter` por item (debug). |
| `grid/events/onMainGridDragEnter.ts` | Handler `dragEnter` de la main-grid. |
| `grid/events/onMainGridDragOver.ts` | Handler `dragOver` de la main-grid. |
| `grid/events/onMainGridDropDragOver.ts` | Handler de `onDropDragOver` para detectar hover sobre contenedores y marcar borde. |
| `grid/handlers/ResizeHandlers.tsx` | Resize handle custom (`e` y `s`) para RGL con UI minimalista. |
| `grid/handlers/WidgetHandlers.tsx` | Overlay de acciones por widget (arrastrar/eliminar). |
| `grid/main/buildWidgetCard.tsx` | Resuelve qué componente renderizar según `kind` y `widgetKey`. |
| `grid/main/main-grid.tsx` | Grid principal (`ReactGridLayout`) y wiring de drag/drop/resize. |
| `grid/main/useContainerWidth.ts` | Hook para medir ancho de contenedor con `ResizeObserver`. |
| `layout/actions.tsx` | Barra de acciones: editar, guardar, cancelar, limpiar. |
| `layout/cover.tsx` | Pantalla vacía del dashboard con CTA para comenzar a editar. |
| `layout/loader.tsx` | Loader de carga del dashboard. |
| `modals/modals.tsx` | Composición de modales (descartar cambios y limpiar tablero). |

