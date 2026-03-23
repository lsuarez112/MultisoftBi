import type { ChartWidgetCardProps, DesignWidgetCardProps, WidgetKind } from '@/components/dashboard_v2/catalog/types'

import { BAR_CARD } from '../charts/bar.tsx'
import { AREA_CARD } from '../charts/area.tsx'
import { LINE_CARD } from '../charts/line.tsx'
import { PIE_CARD } from '../charts/pie.tsx'
import { TABLE_CARD } from '../charts/table.tsx'
import { KPI_CARD } from '../charts/kpi.tsx'

import { ROW_CARD } from '../design/row.tsx'
import { ROW_RGL_TEST_CARD } from '../design/row-rgl-test.tsx'
import { COLUMN_CARD } from '../design/column.tsx'
import { TABS_CARD } from '../design/tabs.tsx'
import { HEADER_CARD } from '../design/header.tsx'
import { TEXT_CARD } from '../design/text.tsx'
import { DIVIDER_CARD } from '../design/divider.tsx'
import { BUTTON_CARD } from '../design/button.tsx'
import { IFRAME_CARD } from '../design/iframe.tsx'

type BuildWidgetCardArgs = {
  kind?: WidgetKind
  widgetKey?: string
  widgetId: string
}

export function buildWidgetCard({ kind, widgetKey, widgetId }: BuildWidgetCardArgs) {
  const label = widgetKey ?? 'unknown'

  const defaultUnknownCard = (
    <div className="flex h-full w-full flex-col justify-center gap-1 bg-muted/30 p-3">
      <div className="text-xs font-mono opacity-60">{widgetId}</div>
      <div className="text-sm font-semibold">{label}</div>
      <div className="text-xs text-muted-foreground">demo: unknown widget</div>
    </div>
  )

  if (kind === 'CHART') {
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
      default:
        return defaultUnknownCard
    }
  }

  if (kind === 'CONTAINER') {
    const props: DesignWidgetCardProps = { label, widgetId }
    switch (label) {
      case 'row-rgl-test':
        return <ROW_RGL_TEST_CARD {...props} />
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
        return defaultUnknownCard
    }
  }

  return defaultUnknownCard
}

