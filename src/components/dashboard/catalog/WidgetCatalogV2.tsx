import { Card, CardContent } from '@/components/ui/card'
import { useDashboardStore } from '@/store/useDashboardStore'

import { WIDGET_REGISTRY } from '@/components/dashboard_v2/catalog/data'
import type { WidgetDefinition } from '@/components/dashboard_v2/catalog/types'

function CatalogDnDItem({
  widget,
}: {
  widget: WidgetDefinition
}) {
  const { isEditMode, setDroppingItemSize } = useDashboardStore()
  return (
    <Card
      draggable={isEditMode}
      onDragStart={(e) => {
        if (!isEditMode) return
        setDroppingItemSize(widget.dimensions.w, widget.dimensions.h)

        // Necesario para compatibilidad con react-grid-layout (Firefox incluido)
        e.dataTransfer?.setData('text/plain', '')
        e.dataTransfer?.setData('widgetKind', widget.kind)
        e.dataTransfer?.setData('widgetKey', widget.type)
        e.dataTransfer!.effectAllowed = 'move'
      }}
      className="rounded-bubble border-border bg-card text-card-foreground shadow-sm cursor-grab active:cursor-grabbing select-none"
    >
      <CardContent className="p-3">
        <div className="text-xs font-mono">{widget.label}</div>
        <div className="mt-1 text-[11px] text-muted-foreground">
          w={widget.dimensions.w} h={widget.dimensions.h}
        </div>
      </CardContent>
    </Card>
  )
}

export function WidgetCatalogV2() {
  const { isEditMode } = useDashboardStore()

  if (!isEditMode) return null

  return (
    <div className="my-2 flex min-h-0 flex-1 flex-col gap-3 overflow-hidden rounded-bubble bg-card p-3 shadow-sm">
      <div className="text-xs font-mono text-muted-foreground">Arrastrá para soltar en la main grid</div>

      {WIDGET_REGISTRY.row && <CatalogDnDItem widget={WIDGET_REGISTRY.row} />}
      {WIDGET_REGISTRY.bar && <CatalogDnDItem widget={WIDGET_REGISTRY.bar} />}
    </div>
  )
}
