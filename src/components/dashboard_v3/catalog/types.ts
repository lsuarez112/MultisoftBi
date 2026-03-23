export type WidgetKind = 'CHART' | 'CONTAINER';

export type WidgetType =
  | 'table' | 'line' | 'area' | 'bar' | 'pie' | 'kpi' | 'demo' // Charts
  | 'row' | 'column' | 'tabs' | 'header' | 'text' | 'divider' | 'button' | 'iframe'; // Layout

export interface WidgetDefinition {
  type: WidgetType;
  kind: WidgetKind;
  label: string;
  description?: string;
  icon: any; // Lucide icon component
  badge: {
    label: string;
    className: string;
  };
  dimensions: {
    w: number;
    h: number;
  };
}

// Props base para render de cards demo (MVP visual) en la main grid.
export type ChartWidgetCardProps = {
  label: string
  widgetId: string
}

export type DesignWidgetCardProps = {
  label: string
  widgetId: string
}