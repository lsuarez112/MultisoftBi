import { useDrag } from 'react-dnd';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { NEW_COMPONENTS_SOURCE_ID } from '../../utils/constants';
import type { DragItem } from '../../types/layout';
import type { CatalogItemDefinition } from '../catalogData';

export interface WidgetCatalogCardProps {
  item: CatalogItemDefinition;
  /** Si true, el elemento no se puede arrastrar */
  disabled?: boolean;
  className?: string;
}

export function WidgetCatalogCard({ item, disabled = false, className }: WidgetCatalogCardProps) {
  const Icon = item.icon;

  const [{ isDragging }, dragRef] = useDrag(() => ({
    type: item.type as any,
    item: () => {
      console.log(`[DND EVENT] Started dragging item from catalog: ${item.label} (Type: ${item.type})`);
      return {
        type: item.type as any,
        id: NEW_COMPONENTS_SOURCE_ID,
        meta: {
          ...item.meta,
          width: item.dimensions?.w,
          height: item.dimensions?.h,
        },
        index: 0,
        parentId: NEW_COMPONENTS_SOURCE_ID,
        parentType: 'DASHBOARD_ROOT', 
      } as DragItem;
    },
    canDrag: () => !disabled,
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    })
  }), [item, disabled]);

  return (
    <Card
      ref={dragRef as any}
      unselectable="on"
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      className={cn(
        'rounded-bubble border-border bg-card transition-colors shrink-0',
        !disabled && 'cursor-grab active:cursor-grabbing hover:border-primary/50 hover:bg-muted/40 hover:shadow-sm',
        disabled && 'cursor-not-allowed opacity-60',
        isDragging && 'opacity-50 ring-2 ring-primary ring-offset-1',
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
  );
}
