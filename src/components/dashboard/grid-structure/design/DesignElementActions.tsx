import React from 'react'
import { GripVertical, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ActionsOrientation = 'vertical' | 'horizontal'
export type ActionsPosition = 'left' | 'right' | 'top' | 'bottom'

export interface DesignElementActionsProps {
  /** Icono informativo (ej. el de la Card del elemento), gris, no clickeable. */
  infoIcon: React.ReactNode
  /** Elimina el elemento y sus hijos de la grilla (sin confirmación). */
  onDelete: () => void
  orientation: ActionsOrientation
  position: ActionsPosition
  /** Ref del handle de arrastre (GripVertical) para useDraggable. */
  gripRef: React.Ref<HTMLDivElement | null>
  /** Clase del contenedor que hace hover (ej. "group") para mostrar la barra. */
  className?: string
}

const POSITION_STYLES: Record<ActionsPosition, string> = {
  left: 'left-2 top-1/2 -translate-y-1/2',
  right: 'right-2 top-1/2 -translate-y-1/2',
  top: 'top-2 left-1/2 -translate-x-1/2',
  bottom: 'bottom-2 left-1/2 -translate-x-1/2',
}

/**
 * Barra de acciones que se muestra solo al hacer hover en el elemento de diseño.
 * Orden: icono informativo (gris) → Trash2 (borrar) → GripVertical (arrastrar).
 */
export const DesignElementActions = React.memo(function DesignElementActions({
  infoIcon,
  onDelete,
  orientation,
  position,
  gripRef,
  className,
}: DesignElementActionsProps) {
  const isVertical = orientation === 'vertical'
  const flexDir = isVertical ? 'flex-col' : 'flex-row'
  const gap = 'gap-0.5'

  return (
    <div
      className={cn(
        'absolute z-20 flex items-center justify-center bg-white rounded-bubble p-0.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100 shadow-sm',
        flexDir,
        gap,
        POSITION_STYLES[position],
        className
      )}
    >
      {/* Icono informativo: gris, no clickeable */}
      <div
        className={cn(
          'flex items-center justify-center text-gray-400 pointer-events-none size-3',
           isVertical && 'py-2',
           !isVertical && 'px-2',
          )}
      >
        {infoIcon}
      </div>
      {/* Borrar: rojo, ejecuta onDelete */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          onDelete()
        }}
        className="flex items-center justify-center text-red-500 hover:text-red-600 rounded p-0.5 transition-colors cursor-pointer size-5"
        title="Eliminar elemento y su contenido"
        aria-label="Eliminar"
      >
        <Trash2 className="size-4" />
      </button>
      {/* Handle de arrastre */}
      <div
        ref={gripRef as React.RefObject<HTMLDivElement>}
        className="flex items-center justify-center rounded cursor-grab active:cursor-grabbing text-gray-500 hover:text-gray-700 size-5"
        title="Mover"
        aria-label="Mover"
      >
        <GripVertical className="size-4" />
      </div>
    </div>
  )
})
