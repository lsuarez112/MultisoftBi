import { getIconForType } from './badgeDragImage'
import type { WidgetType } from '@/store/useGridStore'
import type { CatalogDragData } from './cards/WidgetCard'

/** Source con forma de draggable del catálogo (type + data). */
export interface CatalogDragSource {
  type?: string
  data?: CatalogDragData
}

/**
 * Contenido del DragOverlay cuando se arrastra un ítem desde el catálogo.
 * Recibe el source desde DragOverlay children={(source) => ...}.
 */
export function CatalogDragOverlayContent({ source }: { source: CatalogDragSource | null | undefined }) {
  if (!source || source.type !== 'catalog-widget') return null

  const data = source.data
  if (!data || data.source !== 'catalog') return null

  const Icon = getIconForType(data.widgetType as WidgetType)
  return (
    <div
      className="inline-flex items-center gap-2 rounded-bubble border border-border bg-background px-3 py-2 text-sm font-semibold text-foreground shadow-md"
      data-drag-overlay
    >
      <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      <span>{data.label}</span>
    </div>
  )
}
