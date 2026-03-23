import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { useDashboardStore } from '@/store/useDashboardStore'
import type { WidgetDefinition } from '@/components/dashboard_v2/catalog/types'

export type WidgetCatalogItem = WidgetDefinition

/** Data que lleva el draggable cuando el origen es el catálogo (para handleDragEnd). */
export interface CatalogDragData {
  source: 'catalog'
  widgetType: string
  label: string
  key: string
}

interface WidgetCatalogCardProps {
  item: WidgetCatalogItem
  /** Si true, el elemento no se puede arrastrar (p. ej. gráfico ya colocado en el dashboard). */
  disabled?: boolean
  className?: string
}

export function WidgetCatalogCard({ item, disabled = false, className }: WidgetCatalogCardProps) {
  const Icon = item.icon
  const { isEditMode, setDroppingItemSize, setCatalogDragging } = useDashboardStore()

  const effectiveDisabled = disabled || !isEditMode

  const widgetKind = item.kind
  const defaultW = item.dimensions.w
  const defaultH = item.dimensions.h

  return (
    <Card
      draggable={!effectiveDisabled}
      unselectable="on"
      role="button"
      tabIndex={effectiveDisabled ? -1 : 0}
      aria-disabled={effectiveDisabled}
      onDragStart={(e) => {
        if (effectiveDisabled) return

        setCatalogDragging(true)

        console.log('[WidgetCatalog] dragStart', {
          widgetKind,
          widgetKey: item.type,
          defaultW,
          defaultH,
          isEditMode,
        })

        setDroppingItemSize(defaultW, defaultH)

        // Compatibilidad con react-grid-layout (Firefox incluido)
        // IMPORTANTE: replicamos el demo -> text/plain debe existir (y suele ser mejor vacío).
        e.dataTransfer?.setData('text/plain', '')

        // Metadata propia (se lee en onDrop). No dependemos de esto para el placeholder.
        e.dataTransfer?.setData(
          'application/x-dashboard-widget',
          JSON.stringify({ widgetKind, widgetKey: item.type })
        )
        e.dataTransfer?.setData('widgetKind', widgetKind)
        e.dataTransfer?.setData('widgetKey', item.type)
        e.dataTransfer!.effectAllowed = 'move'
      }}
      onDragEnd={() => setCatalogDragging(false)}
      className={cn(
        'rounded-bubble border-border bg-card transition-colors shrink-0',
        !effectiveDisabled && 'cursor-grab active:cursor-grabbing hover:border-primary/50 hover:bg-muted/40 hover:shadow-sm',
        effectiveDisabled && 'cursor-not-allowed opacity-60',
        className
      )}
    >
      <CardContent className="flex flex-col gap-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p
              className="flex min-w-0 items-center gap-2 truncate text-xs font-mono text-foreground"
              title={item.label}
            >
              <Icon className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate">{item.label}</span>
            </p>
            {item.description && (
              <p className="truncate text-[11px] text-muted-foreground" title={item.description}>
                {item.description}
              </p>
            )}
          </div>
          <Badge
            variant="secondary"
            className={cn(
              'shrink-0 border-0 text-xs font-medium text-white',
              item.badge.className ?? 'bg-primary'
            )}
          >
            {item.badge.label}
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}
