import type { ChartWidgetCardProps } from '@/components/dashboard_v2/catalog/types'
import { useDashboardStore } from '@/store/useDashboardStore'
import { WidgetHandlers } from '../handlers/WidgetHandlers'

export function PIE_CARD({ label, widgetId }: ChartWidgetCardProps) {
  const isEditMode = useDashboardStore((s) => s.isEditMode)

  return (
    <div className="group relative flex h-full w-full flex-col justify-center gap-1 rounded-bubble border bg-violet-500/15 border-violet-500/30 p-3">
      {isEditMode && <WidgetHandlers />}
      <div className="text-xs font-mono opacity-60">{widgetId}</div>
      <div className="text-sm font-semibold">Chart: {label}</div>
      <div className="text-xs text-muted-foreground">demo card</div>
    </div>
  )
}

