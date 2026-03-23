import React from 'react'
import { useDraggable } from '@dnd-kit/react'
import { GripVertical } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Widget/item: draggable solo desde el grip handle. El destino se resuelve en handleDragEnd.
 */
export const Item = React.memo(function Item({
  id,
  index,
  fatherContainer,
}: {
  id: string
  index: number
  fatherContainer: string
}) {
  const { ref, handleRef, isDragging } = useDraggable({
    id,
    type: 'item',
    data: { type: 'widget' as const, containerId: fatherContainer },
  })

  return (
    <div
      className={cn(
        'relative bg-white border-2 border-slate-300 w-full h-full flex items-center justify-center font-bold text-slate-500 shadow-sm shrink-0'
      )}
      ref={ref as React.Ref<HTMLDivElement>}
      data-dragging={isDragging}
      style={{ opacity: isDragging ? 0.3 : 1 }}
    >
      <div
        ref={handleRef as React.Ref<HTMLDivElement>}
        className="absolute left-1 top-1 z-20 flex items-center justify-center bg-red-500 text-white rounded cursor-grab active:cursor-grabbing"
        style={{ width: 20, height: 20 }}
        title="Mover item"
      >
        <GripVertical className="size-3" />
      </div>
      Item {id}
    </div>
  )
})
