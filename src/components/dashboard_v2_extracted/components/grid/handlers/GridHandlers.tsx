import { GripVertical, Trash2 } from 'lucide-react';
import React from 'react';
import { cn } from '@/lib/utils';

export interface GridHandlersProps {
  onDelete?: () => void;
  dragRef?: any;
  variant?: 'design' | 'component';
  className?: string;
}

export const GridHandlers: React.FC<GridHandlersProps> = ({ 
  onDelete, 
  dragRef, 
  variant = 'component',
  className 
}) => {
  const canDelete = typeof onDelete === 'function';

  if (variant === 'design') {
    return (
      <div
        className={cn(
          'absolute -left-6 top-1/2 -translate-y-1/2 z-50 flex flex-col items-center gap-1 rounded-bubble bg-white border border-slate-200 p-1 shadow-sm transition-opacity duration-150',
          'opacity-0 group-hover:opacity-100 group-hover/row:opacity-100 group-hover/col:opacity-100 group-hover/tabs:opacity-100',
          className
        )}
      >
        <div
          ref={dragRef}
          className="flex size-5 items-center justify-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-grab active:cursor-grabbing"
          title="Mover"
        >
          <GripVertical className="size-4 pointer-events-none" />
        </div>
        <button
          type="button"
          disabled={!canDelete}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (canDelete) onDelete();
          }}
          className={cn(
            'flex size-5 items-center justify-center rounded p-0.5 transition-colors',
            canDelete ? 'cursor-pointer text-red-500 hover:bg-red-50 hover:text-red-600' : 'cursor-not-allowed text-red-300'
          )}
          title="Eliminar"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'absolute right-2 top-2 z-50 flex items-center gap-1 rounded-bubble bg-white p-1 shadow-sm transition-opacity duration-150',
        'opacity-0 group-hover/widget:opacity-100 group-hover:opacity-100',
        className
      )}
    >
      <button
        type="button"
        disabled={!canDelete}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (canDelete) onDelete();
        }}
        className={cn(
          'flex size-5 items-center justify-center rounded p-0.5 transition-colors',
          canDelete ? 'cursor-pointer text-red-500 hover:bg-red-50 hover:text-red-600' : 'cursor-not-allowed text-red-300'
        )}
        title="Eliminar"
      >
        <Trash2 className="size-4" />
      </button>

      <div
        ref={dragRef}
        className="flex size-5 items-center justify-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-grab active:cursor-grabbing"
        title="Mover"
      >
        <GripVertical className="size-4 pointer-events-none" />
      </div>
    </div>
  );
};
