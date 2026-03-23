import type { WidgetType } from '@/store/useGridStore'
import {
  AreaChart,
  BarChart3,
  LineChart,
  PieChart,
  Table,
  LayoutTemplate,
  KanbanSquare,
  Columns,
  Rows,
  PanelsTopLeft,
  Type,
  Minus,
  Square,
  Globe,
} from 'lucide-react'
import type { WidgetCatalogItem } from './cards/WidgetCard'

/**
 * Catálogo hardcodeado de componentes para modo prueba.
 * Corresponde a los widgets en @/components/widgets/charts (AreaChartWidget, LineChartWidget, etc.).
 */
export interface ComponentCatalogEntry extends WidgetCatalogItem {
  type: WidgetType
}

export const COMPONENT_CATALOG: ComponentCatalogEntry[] = [
  {
    key: 'area',
    type: 'area',
    label: 'Gráfico de Área',
    icon: AreaChart,
    badgeLabel: 'Gráfico',
    badgeClassName: 'bg-emerald-600 hover:bg-emerald-700',
    description: 'AreaChartWidget — series acumulativas',
  },
  {
    key: 'line',
    type: 'line',
    label: 'Gráfico de Líneas',
    icon: LineChart,
    badgeLabel: 'Gráfico',
    badgeClassName: 'bg-blue-600 hover:bg-blue-700',
    description: 'LineChartWidget — tendencias en el tiempo',
  },
  {
    key: 'bar',
    type: 'bar',
    label: 'Gráfico de Barras',
    icon: BarChart3,
    badgeLabel: 'Gráfico',
    badgeClassName: 'bg-amber-500 hover:bg-amber-600 text-slate-900',
    description: 'BarChartWidget — comparación de categorías',
  },
  {
    key: 'pie',
    type: 'pie',
    label: 'Gráfico de Torta',
    icon: PieChart,
    badgeLabel: 'Gráfico',
    badgeClassName: 'bg-violet-600 hover:bg-violet-700',
    description: 'PieChartWidget — proporciones',
  },
  {
    key: 'table',
    type: 'table',
    label: 'Tabla de Datos',
    icon: Table,
    badgeLabel: 'Tabla',
    badgeClassName: 'bg-cyan-600 hover:bg-cyan-700',
    description: 'TableWidget — datos tabulares',
  },
  {
    key: 'kpi',
    type: 'kpi',
    label: 'Card KPI',
    icon: KanbanSquare,
    badgeLabel: 'KPI',
    badgeClassName: 'bg-rose-500 hover:bg-rose-600',
    description: 'KpiWidget — indicador clave con tendencia',
  },
  {
    key: 'demo',
    type: 'demo',
    label: 'Contenedor Vacío',
    icon: LayoutTemplate,
    badgeLabel: 'Layout',
    badgeClassName: 'bg-slate-600 hover:bg-slate-700',
    description: 'Contenedor para agrupar o placeholder',
  },
]

/** Tipos que se consideran "gráficos" (solo una instancia por key en el dashboard). Para disabled en la card. */
export const CHART_CATALOG_TYPES = ['area', 'line', 'bar', 'pie', 'table', 'kpi'] as const

/**
 * Catálogo de elementos de diseño (layout, estructura, contenido).
 * Misma forma que componentes para usar WidgetCatalogCard.
 */
export interface DesignElementCatalogEntry extends WidgetCatalogItem {
  type: WidgetType
}

export const DESIGN_ELEMENTS_CATALOG: DesignElementCatalogEntry[] = [
  {
    key: 'row',
    type: 'row',
    label: 'Fila',
    icon: Rows,
    badgeLabel: 'Layout',
    badgeClassName: 'bg-gray-500 hover:bg-gray-600',
    description: 'Contenedor horizontal para agrupar widgets',
  },
  {
    key: 'column',
    type: 'column',
    label: 'Columna',
    icon: Columns,
    badgeLabel: 'Layout',
    badgeClassName: 'bg-gray-600 hover:bg-gray-700',
    description: 'Contenedor vertical dentro de una fila',
  },
  {
    key: 'tabs',
    type: 'tabs',
    label: 'Tabs',
    icon: PanelsTopLeft,
    badgeLabel: 'Contenedor',
    badgeClassName: 'bg-gray-500 hover:bg-gray-600',
    description: 'Pestañas para organizar contenido',
  },
  {
    key: 'header',
    type: 'header',
    label: 'Header',
    icon: Type,
    badgeLabel: 'Texto',
    badgeClassName: 'bg-gray-400 hover:bg-gray-500 text-gray-900',
    description: 'Título o encabezado de sección',
  },
  {
    key: 'text',
    type: 'text',
    label: 'Texto',
    icon: Type,
    badgeLabel: 'Contenido',
    badgeClassName: 'bg-gray-500 hover:bg-gray-600',
    description: 'Bloque de texto libre',
  },
  {
    key: 'divider',
    type: 'divider',
    label: 'Separador',
    icon: Minus,
    badgeLabel: 'Layout',
    badgeClassName: 'bg-gray-600 hover:bg-gray-700',
    description: 'Línea divisoria horizontal o vertical',
  },
  {
    key: 'button',
    type: 'button',
    label: 'Botón',
    icon: Square,
    badgeLabel: 'Acción',
    badgeClassName: 'bg-gray-500 hover:bg-gray-600',
    description: 'Botón para acciones o enlaces',
  },
  {
    key: 'iframe',
    type: 'iframe',
    label: 'iFrame',
    icon: Globe,
    badgeLabel: 'Embebido',
    badgeClassName: 'bg-gray-600 hover:bg-gray-700',
    description: 'Incrustar página o contenido externo',
  },
]
