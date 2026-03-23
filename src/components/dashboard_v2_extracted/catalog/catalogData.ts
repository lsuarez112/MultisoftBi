import {
  AreaChart,
  BarChart3,
  Columns,
  Globe,
  KanbanSquare,
  LineChart,
  Minus,
  PanelsTopLeft,
  PieChart,
  Rows,
  Square,
  Table,
  Type,
} from 'lucide-react';
import { COMPONENT_TYPES, type ComponentType } from '../utils/constants';

export interface CatalogItemDefinition {
  type: ComponentType | string;
  kind: 'CHART' | 'CONTAINER';
  label: string;
  icon: any; // Lucide icon
  description: string;
  badge: {
    label: string;
    className: string;
  };
  meta?: any;
  dimensions?: { w: number; h: number };
}

export const CHART_COMPONENTS: CatalogItemDefinition[] = [
  {
    type: COMPONENT_TYPES.CHART, kind: 'CHART', label: 'Área', icon: AreaChart,
    description: 'Series acumulativas',
    badge: { label: 'Gráfico', className: 'bg-emerald-600' },
    meta: { chartType: 'area', text: 'Área' },
    dimensions: { w: 6, h: 4 }
  },
  {
    type: COMPONENT_TYPES.CHART, kind: 'CHART', label: 'Líneas', icon: LineChart,
    description: 'Tendencias en el tiempo',
    badge: { label: 'Gráfico', className: 'bg-blue-600' },
    meta: { chartType: 'line', text: 'Líneas' },
    dimensions: { w: 6, h: 4 }
  },
  {
    type: COMPONENT_TYPES.CHART, kind: 'CHART', label: 'Barras', icon: BarChart3,
    description: 'Comparación de categorías',
    badge: { label: 'Gráfico', className: 'bg-amber-500' },
    meta: { chartType: 'bar', text: 'Barras' },
    dimensions: { w: 6, h: 4 }
  },
  {
    type: COMPONENT_TYPES.CHART, kind: 'CHART', label: 'Torta', icon: PieChart,
    description: 'Proporciones',
    badge: { label: 'Gráfico', className: 'bg-violet-600' },
    meta: { chartType: 'pie', text: 'Torta' },
    dimensions: { w: 4, h: 4 }
  },
  {
    type: COMPONENT_TYPES.CHART, kind: 'CHART', label: 'Tabla', icon: Table,
    description: 'Datos tabulares',
    badge: { label: 'Tabla', className: 'bg-cyan-600' },
    meta: { chartType: 'table', text: 'Tabla' },
    dimensions: { w: 12, h: 6 }
  },
  {
    type: COMPONENT_TYPES.CHART, kind: 'CHART', label: 'KPI', icon: KanbanSquare,
    description: 'Indicador clave',
    badge: { label: 'KPI', className: 'bg-rose-500' },
    meta: { chartType: 'kpi', text: 'KPI' },
    dimensions: { w: 3, h: 2 }
  },
];

export const DESIGN_COMPONENTS: CatalogItemDefinition[] = [
  {
    type: COMPONENT_TYPES.ROW, kind: 'CONTAINER', label: 'Fila', icon: Rows,
    description: 'Contenedor horizontal',
    badge: { label: 'Layout', className: 'bg-gray-500' },
    dimensions: { w: 12, h: 10 }
  },
  {
    type: COMPONENT_TYPES.COLUMN, kind: 'CONTAINER', label: 'Columna', icon: Columns,
    description: 'Contenedor vertical',
    badge: { label: 'Layout', className: 'bg-gray-600' },
    dimensions: { w: 6, h: 12 }
  },
  {
    type: COMPONENT_TYPES.TABS, kind: 'CONTAINER', label: 'Tabs', icon: PanelsTopLeft,
    description: 'Pestañas para organizar contenido',
    badge: { label: 'Contenedor', className: 'bg-gray-500' },
    dimensions: { w: 6, h: 10 }
  },
  {
    type: COMPONENT_TYPES.HEADER, kind: 'CONTAINER', label: 'Header', icon: Type,
    description: 'Título o encabezado de sección',
    badge: { label: 'Texto', className: 'bg-gray-400 text-gray-900' },
    meta: { text: 'Título' },
    dimensions: { w: 12, h: 4 }
  },
  {
    type: COMPONENT_TYPES.MARKDOWN, kind: 'CONTAINER', label: 'Texto', icon: Type,
    description: 'Bloque de texto libre',
    badge: { label: 'Contenido', className: 'bg-gray-500' },
    meta: { text: 'Bloque de texto' },
    dimensions: { w: 6, h: 3 }
  },
  {
    type: COMPONENT_TYPES.DIVIDER, kind: 'CONTAINER', label: 'Separador', icon: Minus,
    description: 'Línea divisoria',
    badge: { label: 'Layout', className: 'bg-gray-600' },
    dimensions: { w: 12, h: 1 }
  },
  {
    type: 'BUTTON', kind: 'CONTAINER', label: 'Botón', icon: Square,
    description: 'Botón para acciones o enlaces',
    badge: { label: 'Acción', className: 'bg-gray-500' },
    meta: { text: 'Click Aquí' },
    dimensions: { w: 3, h: 1 }
  },
  {
    type: 'IFRAME', kind: 'CONTAINER', label: 'iFrame', icon: Globe,
    description: 'Incrustar página o contenido externo',
    badge: { label: 'Embebido', className: 'bg-gray-600' },
    meta: { url: 'https://example.com' },
    dimensions: { w: 6, h: 6 }
  },
];
