import { GripVertical, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface WidgetHandlersProps {
  onDelete?: () => void
  className?: string
}

export function WidgetHandlers({ onDelete, className }: WidgetHandlersProps) {
  const canDelete = typeof onDelete === 'function'

  return (
    <div
      className={cn(
        'absolute right-2 top-2 z-20 flex items-center gap-1 rounded-bubble bg-white p-1 shadow-sm transition-opacity duration-150',
        'opacity-0 group-hover:opacity-100',
        className
      )}
    >
      <button
        type="button"
        disabled={!canDelete}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          if (canDelete) onDelete()
        }}
        className={cn(
          'flex size-5 items-center justify-center rounded p-0.5 transition-colors',
          canDelete
            ? 'cursor-pointer text-red-500 hover:text-red-600'
            : 'cursor-not-allowed text-red-300'
        )}
        title={canDelete ? 'Eliminar' : 'Eliminar (próximamente)'}
        aria-label={canDelete ? 'Eliminar' : 'Eliminar (próximamente)'}
      >
        <Trash2 className="size-4" />
      </button>

      <div
        className="widget-drag-handle flex size-5 items-center justify-center rounded text-gray-500 hover:text-gray-700 cursor-grab active:cursor-grabbing"
        title="Mover"
        aria-label="Mover"
      >
        <GripVertical className="size-4 pointer-events-none" />
      </div>
    </div>
  )
}

