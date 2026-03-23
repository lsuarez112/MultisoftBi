import type { DesignElementCatalogEntry } from './widgetCatalogData'
import { WidgetCatalogCard } from './cards/WidgetCard'

interface DesignElementCatalogCardProps {
  item: DesignElementCatalogEntry
  className?: string
}

/**
 * Card de un elemento de diseño (row, column, tabs, header, etc.) en el catálogo.
 * Separado de los widgets tipo chart.
 */
export function DesignElementCatalogCard({ item, className }: DesignElementCatalogCardProps) {
  return <WidgetCatalogCard item={item} className={className} />
}
