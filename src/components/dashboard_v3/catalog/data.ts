import {
  AreaChart,
  BarChart3,
  Columns,
  Globe,
  KanbanSquare,
  LayoutTemplate,
  LineChart,
  Minus,
  PanelsTopLeft,
  PieChart,
  Rows,
  Square,
  Table,
  Type,
} from 'lucide-react'
import type { WidgetDefinition, WidgetType } from './types'

export const WIDGET_REGISTRY: Partial<Record<WidgetType, WidgetDefinition>> = {
  // --- GRÁFICOS Y DATOS ---
  area: {
    type: 'area', kind: 'CHART', label: 'Área', icon: AreaChart,
    description: 'Series acumulativas',
    badge: { label: 'Gráfico', className: 'bg-emerald-600' },
    dimensions: { w: 6, h: 4 }
  },
  line: {
    type: 'line', kind: 'CHART', label: 'Líneas', icon: LineChart,
    description: 'Tendencias en el tiempo',
    badge: { label: 'Gráfico', className: 'bg-blue-600' },
    dimensions: { w: 6, h: 4 }
  },
  bar: {
    type: 'bar', kind: 'CHART', label: 'Barras', icon: BarChart3,
    description: 'Comparación de categorías',
    badge: { label: 'Gráfico', className: 'bg-amber-500' },
    dimensions: { w: 6, h: 4 }
  },
  pie: {
    type: 'pie', kind: 'CHART', label: 'Torta', icon: PieChart,
    description: 'Proporciones',
    badge: { label: 'Gráfico', className: 'bg-violet-600' },
    dimensions: { w: 4, h: 4 }
  },
  table: {
    type: 'table', kind: 'CHART', label: 'Tabla', icon: Table,
    description: 'Datos tabulares',
    badge: { label: 'Tabla', className: 'bg-cyan-600' },
    dimensions: { w: 12, h: 6 }
  },
  kpi: {
    type: 'kpi', kind: 'CHART', label: 'KPI', icon: KanbanSquare,
    description: 'Indicador clave',
    badge: { label: 'KPI', className: 'bg-rose-500' },
    dimensions: { w: 3, h: 2 }
  },
  // --- ELEMENTOS DE DISEÑO / LAYOUT ---
  row: {
    type: 'row', kind: 'CONTAINER', label: 'Fila', icon: Rows,
    description: 'Contenedor horizontal',
    badge: { label: 'Layout', className: 'bg-gray-500' },
    dimensions: { w: 12, h: 10 }
  },
  column: {
    type: 'column', kind: 'CONTAINER', label: 'Columna', icon: Columns,
    description: 'Contenedor vertical',
    badge: { label: 'Layout', className: 'bg-gray-600' },
    dimensions: { w: 6, h: 12 }
  },
  tabs: {
    type: 'tabs', kind: 'CONTAINER', label: 'Tabs', icon: PanelsTopLeft,
    description: 'Pestañas para organizar contenido',
    badge: { label: 'Contenedor', className: 'bg-gray-500' },
    dimensions: { w: 6, h: 10 }
  },
  header: {
    type: 'header', kind: 'CONTAINER', label: 'Header', icon: Type,
    description: 'Título o encabezado de sección',
    badge: { label: 'Texto', className: 'bg-gray-400 text-gray-900' },
    dimensions: { w: 12, h: 4 }
  },
  text: {
    type: 'text', kind: 'CONTAINER', label: 'Texto', icon: Type,
    description: 'Bloque de texto libre',
    badge: { label: 'Contenido', className: 'bg-gray-500' },
    dimensions: { w: 6, h: 3 }
  },
  divider: {
    type: 'divider', kind: 'CONTAINER', label: 'Separador', icon: Minus,
    description: 'Línea divisoria',
    badge: { label: 'Layout', className: 'bg-gray-600' },
    dimensions: { w: 12, h: 1 }
  },
  button: {
    type: 'button', kind: 'CONTAINER', label: 'Botón', icon: Square,
    description: 'Botón para acciones o enlaces',
    badge: { label: 'Acción', className: 'bg-gray-500' },
    dimensions: { w: 3, h: 1 }
  },
  iframe: {
    type: 'iframe', kind: 'CONTAINER', label: 'iFrame', icon: Globe,
    description: 'Incrustar página o contenido externo',
    badge: { label: 'Embebido', className: 'bg-gray-600' },
    dimensions: { w: 6, h: 6 }
  },
}

// Helpers para el Catálogo (UI)
export const CHART_WIDGETS = Object.values(WIDGET_REGISTRY).filter(
  (w): w is WidgetDefinition => Boolean(w && w.kind === 'CHART')
)
export const LAYOUT_WIDGETS = Object.values(WIDGET_REGISTRY).filter(
  (w): w is WidgetDefinition => Boolean(w && w.kind === 'CONTAINER')
)