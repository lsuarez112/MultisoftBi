import React from 'react';
import type { ChartWidgetCardProps, DesignWidgetCardProps } from '@/components/dashboard_v3/catalog/types'
import type { LayoutNode } from '@/components/dashboard_v3/dashboard-grid-lib/src/types'

import { BAR_CARD } from '../charts/bar'
import { AREA_CARD } from '../charts/area'
import { LINE_CARD } from '../charts/line'
import { PIE_CARD } from '../charts/pie'
import { TABLE_CARD } from '../charts/table'
import { KPI_CARD } from '../charts/kpi'

import { ROW_CARD } from '../design/row'
import { COLUMN_CARD } from '../design/column'
import { TABS_CARD } from '../design/tabs'
import { HEADER_CARD } from '../design/header'
import { TEXT_CARD } from '../design/text'
import { DIVIDER_CARD } from '../design/divider'
import { BUTTON_CARD } from '../design/button'
import { IFRAME_CARD } from '../design/iframe'

export function buildWidgetCard(node: LayoutNode) {
  const widgetKey = node.meta?.widgetKey as string | undefined;
  const label = widgetKey ?? node.type.toLowerCase();
  const widgetId = node.id;

  const defaultUnknownCard = (
    <div className="flex h-full w-full flex-col justify-center gap-1 bg-muted/30 p-3">
      <div className="text-xs font-mono opacity-60">{widgetId}</div>
      <div className="text-sm font-semibold">{label}</div>
      <div className="text-xs text-muted-foreground">demo: unknown widget</div>
    </div>
  )

  if (node.type === 'CHART' || node.type === 'MARKDOWN') {
    const props: ChartWidgetCardProps = { label, widgetId }
    switch (label) {
      case 'bar':
        return <BAR_CARD {...props} />
      case 'area':
        return <AREA_CARD {...props} />
      case 'line':
        return <LINE_CARD {...props} />
      case 'pie':
        return <PIE_CARD {...props} />
      case 'table':
        return <TABLE_CARD {...props} />
      case 'kpi':
        return <KPI_CARD {...props} />
      case 'text': // Markdown is just a type of chart conceptually for rendering
        return <TEXT_CARD {...(props as any)} />
      default:
        return defaultUnknownCard
    }
  }

  // Si es contenedor u otro
  const props: DesignWidgetCardProps = { label, widgetId }
  switch (label) {
    case 'row':
      return <ROW_CARD {...props} />
    case 'column':
      return <COLUMN_CARD {...props} />
    case 'tabs':
      return <TABS_CARD {...props} />
    case 'header':
      return <HEADER_CARD {...props} />
    case 'text':
      return <TEXT_CARD {...props} />
    case 'divider':
      return <DIVIDER_CARD {...props} />
    case 'button':
      return <BUTTON_CARD {...props} />
    case 'iframe':
      return <IFRAME_CARD {...props} />
    default:
      // Si no cae explícitamente, retorna null porque DashboardGridKit 
      // renderiza los children, y wrapper-card está en DashboardGridKit
      return null;
  }
}
