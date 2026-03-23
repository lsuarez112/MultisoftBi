import React from 'react';
import type { CatalogItemDefinition } from '../catalogData';
import { WidgetCatalogCard } from './WidgetCard';

interface DesignElementCatalogCardProps {
  item: CatalogItemDefinition;
  /** Si true, el elemento no se puede arrastrar. */
  disabled?: boolean;
  className?: string;
}

export function DesignElementCatalogCard({ item, disabled = false, className }: DesignElementCatalogCardProps) {
  return <WidgetCatalogCard item={item} disabled={disabled} className={className} />;
}
