import type { WidgetDefinition } from '@/components/dashboard_v2/catalog/types'
import { WidgetCatalogCard } from './WidgetCard'

interface DesignElementCatalogCardProps {
  item: WidgetDefinition
  /** Si true, el elemento no se puede arrastrar. */
  disabled?: boolean
  className?: string
}

/**
 * Card de un elemento de diseño (row, column, tabs, header, etc.) en el catálogo.
 * Separado de los widgets tipo chart.
 */
export function DesignElementCatalogCard({ item, disabled = false, className }: DesignElementCatalogCardProps) {
  return <WidgetCatalogCard item={item} disabled={disabled} className={className} />
}
