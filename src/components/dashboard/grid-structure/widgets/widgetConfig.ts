/** Eje(s) en los que el widget puede redimensionarse en el grid (solo aplica en modo edición). */
export type ResizeAxis = 'x' | 'y' | 'both' | 'none'

/** Handles de resize compatibles con react-grid-layout (n, s, e, w, ne, nw, se, sw). */
export type ResizeHandleAxis = 's' | 'w' | 'e' | 'n' | 'sw' | 'nw' | 'se' | 'ne'

/* =============================================================================
   Interfaz base (todos los widgets la heredan)
   ============================================================================= */
export interface IWidgetConfigBase {
  type: string
  minW: number
  minH: number
  defaultW: number
  defaultH: number
  maxW?: number
  maxH?: number
  /** Si el widget puede redimensionarse (solo en modo edición). */
  isResizable?: boolean
  /** Eje(s) de resize: 'x' (ancho), 'y' (alto), 'both', 'none'. Por defecto 'both' si isResizable. */
  resizeAxis?: ResizeAxis
}

/* Tipos: gráficos vs elementos de diseño */
export type ChartWidgetType =
  | 'table'
  | 'line'
  | 'area'
  | 'bar'
  | 'pie'
  | 'kpi'
  | 'demo'

export type DesignWidgetType =
  | 'row'
  | 'column'
  | 'tabs'
  | 'header'
  | 'text'
  | 'divider'
  | 'button'
  | 'iframe'

export type WidgetType = ChartWidgetType | DesignWidgetType

export interface WidgetConfigProps extends IWidgetConfigBase {
  type: WidgetType
}

/* =============================================================================
   Contenedor 1: solo widgets de gráficos / datos
   ============================================================================= */
export const CHART_WIDGET_CONFIGS: Record<ChartWidgetType, WidgetConfigProps> = {
  kpi: {
    type: 'kpi',
    minW: 2,
    minH: 2,
    defaultW: 3,
    defaultH: 3,
  },
  demo: {
    type: 'demo',
    minW: 2,
    minH: 2,
    defaultW: 4,
    defaultH: 4,
  },
  area: {
    type: 'area',
    minW: 4,
    minH: 6,
    defaultW: 6,
    defaultH: 8,
  },
  line: {
    type: 'line',
    minW: 4,
    minH: 6,
    defaultW: 6,
    defaultH: 8,
  },
  bar: {
    type: 'bar',
    minW: 4,
    minH: 6,
    defaultW: 6,
    defaultH: 8,
  },
  pie: {
    type: 'pie',
    minW: 4,
    minH: 6,
    defaultW: 4,
    defaultH: 8,
  },
  table: {
    type: 'table',
    minW: 6,
    minH: 6,
    defaultW: 8,
    defaultH: 10,
  },
}

/* =============================================================================
   Contenedor 2: solo elementos de diseño (layout, estructura, contenido)
   ============================================================================= */
export const DESIGN_WIDGET_CONFIGS: Record<DesignWidgetType, WidgetConfigProps> = {
  row: {
    type: 'row',
    minW: 1,
    maxW: 1,
    minH: 2,
    defaultW: 1,
    defaultH: 6,
    isResizable: true,
    resizeAxis: 'y',
  },
  column: {
    type: 'column',
    minW: 2,
    minH: 2,
    defaultW: 4,
    defaultH: 8,
    isResizable: true,
    resizeAxis: 'both',
  },
  tabs: {
    type: 'tabs',
    minW: 4,
    minH: 4,
    defaultW: 6,
    defaultH: 6,
    isResizable: true,
    resizeAxis: 'both',
  },
  header: {
    type: 'header',
    minW: 2,
    minH: 1,
    defaultW: 12,
    defaultH: 1,
  },
  text: {
    type: 'text',
    minW: 2,
    minH: 2,
    defaultW: 6,
    defaultH: 4,
  },
  divider: {
    type: 'divider',
    minW: 2,
    minH: 1,
    defaultW: 12,
    defaultH: 1,
  },
  button: {
    type: 'button',
    minW: 1,
    minH: 1,
    defaultW: 2,
    defaultH: 1,
  },
  iframe: {
    type: 'iframe',
    minW: 4,
    minH: 4,
    defaultW: 6,
    defaultH: 6,
  },
}

/* =============================================================================
   Mapa unificado solo para compatibilidad (quien use WIDGET_CONFIGS sigue igual)
   ============================================================================= */
export const WIDGET_CONFIGS: Record<WidgetType, WidgetConfigProps> = {
  ...CHART_WIDGET_CONFIGS,
  ...DESIGN_WIDGET_CONFIGS,
}

/**
 * Convierte resizeAxis del config a resizeHandles de react-grid-layout.
 * - 'y' → solo sur ['s'] (cambiar altura)
 * - 'x' → solo este ['e'] (cambiar ancho)
 * - 'both' → ['se']
 * - 'none' o isResizable false → no aplicar handles (isResizable false)
 */
export function getResizeHandlesForAxis(
  isResizable: boolean | undefined,
  resizeAxis: ResizeAxis | undefined
): ResizeHandleAxis[] | undefined {
  if (isResizable === false || resizeAxis === 'none') return undefined
  switch (resizeAxis) {
    case 'y':
      return ['s']
    case 'x':
      return ['e']
    case 'both':
    default:
      return ['se']
  }
}
