import type { DesignWidgetCardProps } from '@/components/dashboard_v2/catalog/types'
import { useDashboardStore } from '@/store/useDashboardStore'
import { WidgetHandlers } from '../handlers/WidgetHandlers'

export function IFRAME_CARD({ label, widgetId }: DesignWidgetCardProps) {
  const isEditMode = useDashboardStore((s) => s.isEditMode)

  return (
    <div className="group relative flex h-full w-full flex-col justify-center gap-1 rounded-bubble border bg-fuchsia-500/15 border-fuchsia-500/30 p-3">
      {isEditMode && <WidgetHandlers />}
      <div className="text-xs font-mono opacity-60">{widgetId}</div>
      <div className="text-sm font-semibold">Design: {label}</div>
      <div className="text-xs text-muted-foreground">demo card</div>
    </div>
  )
}

