import type { WidgetDefinition } from '@/components/dashboard_v2/catalog/types'
import { WidgetCatalogCard } from './WidgetCard'

interface ChartCatalogCardProps {
  item: WidgetDefinition
  /** Si true, el gráfico ya está en el dashboard y no se puede arrastrar. */
  disabled?: boolean
  className?: string
}

/**
 * Card de un widget tipo chart (gráfico/datos) en el catálogo.
 * Separado de elementos de diseño para poder aplicar reglas específicas (p. ej. solo una vez por key).
 */
export function ChartCatalogCard({ item, disabled = false, className }: ChartCatalogCardProps) {
  return <WidgetCatalogCard item={item} disabled={disabled} className={className} />
}
