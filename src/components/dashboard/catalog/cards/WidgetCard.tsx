import type { LucideIcon } from 'lucide-react'
import { useDraggable } from '@dnd-kit/react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export interface WidgetCatalogItem {
  /** Clave única para identificar el widget (ej. tipo). */
  key: string
  type: string
  label: string
  icon: LucideIcon
  /** Etiqueta corta para el badge (ej. "Gráfico", "Tabla", "KPI"). */
  badgeLabel: string
  /** Clases para el badge (colores llamativos). */
  badgeClassName?: string
  /** Descripción opcional para búsqueda y tooltip. */
  description?: string
}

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
  const dragId = `catalog-${item.key}`
  const { ref, isDragging } = useDraggable({
    id: dragId,
    type: 'catalog-widget',
    data: {
      source: 'catalog',
      widgetType: item.type,
      label: item.label,
      key: item.key,
    } satisfies CatalogDragData,
    disabled,
  })

  return (
    <Card
      ref={ref}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      className={cn(
        'rounded-bubble border-border bg-card transition-colors shrink-0',
        !disabled && 'cursor-grab active:cursor-grabbing hover:border-primary/50 hover:bg-muted/40 hover:shadow-sm',
        disabled && 'cursor-not-allowed opacity-60',        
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
              item.badgeClassName ?? 'bg-primary'
            )}
          >
            {item.badgeLabel}
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}
