import React from 'react';
import type { CatalogItemDefinition } from '../catalogData';
import { WidgetCatalogCard } from './WidgetCard';

interface ChartCatalogCardProps {
  item: CatalogItemDefinition;
  /** Si true, el gráfico ya está en el dashboard y no se puede arrastrar. */
  disabled?: boolean;
  className?: string;
}

export function ChartCatalogCard({ item, disabled = false, className }: ChartCatalogCardProps) {
  return <WidgetCatalogCard item={item} disabled={disabled} className={className} />;
}
