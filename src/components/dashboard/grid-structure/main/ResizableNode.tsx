import React, { useCallback } from 'react'
import { Resizable } from 're-resizable'
import type { ResizeAxis } from '@/components/dashboard/grid-structure/widgets/widgetConfig'
import { ResizeHandleRight, ResizeHandleBottom, ResizeHandleCorner, HANDLE_SIZE_PX, HANDLE_BAR_WIDTH_PX, CORNER_HANDLE_SIZE_PX } from '@/components/dashboard/grid-structure/design/ResizeHandle'
import type { NumberSize, ResizeDirection, HandleStyles } from 're-resizable'

export interface ResizableNodeProps {
  id: string
  axis: ResizeAxis
  /** Solo para axis 'x' o 'both'. Si no se pasa, width es auto. */
  widthPx?: number
  /** Solo para axis 'y' o 'both'. Si no se pasa, height es auto. */
  heightPx?: number
  minWidth?: number
  minHeight?: number
  onResizeStop: (id: string, delta: NumberSize) => void
  children: React.ReactNode
}

/** Solo el handle indicado por el eje: y = solo abajo, x = solo derecha, both = esquina. */
function axisToEnable(axis: ResizeAxis) {
  return {
    top: false,
    topRight: false,
    topLeft: false,
    left: false,
    right: axis === 'x' || axis === 'both',
    bottom: axis === 'y' || axis === 'both',
    bottomRight: axis === 'both',
    bottomLeft: false,
  }
}

function axisToHandleComponent(axis: ResizeAxis) {
  const handles: Record<string, React.ReactElement> = {}
  if (axis === 'x' || axis === 'both') handles.right = <ResizeHandleRight />
  if (axis === 'y' || axis === 'both') handles.bottom = <ResizeHandleBottom />
  if (axis === 'both') handles.bottomRight = <ResizeHandleCorner />
  return handles
}

export function ResizableNode({
  id,
  axis,
  widthPx,
  heightPx,
  minWidth,
  minHeight,
  onResizeStop,
  children,
}: ResizableNodeProps) {
  if (axis === 'none') {
    return <>{children}</>
  }

  const enable = axisToEnable(axis)
  const handleComponent = axisToHandleComponent(axis)
  const handleStyles: Partial<HandleStyles> = {}
  if (axis === 'y' || axis === 'both') {
    handleStyles.bottom = {
      bottom: 0,
      height: `${HANDLE_SIZE_PX}px`,
      width: `${HANDLE_BAR_WIDTH_PX}px`,
      left: '50%',
      transform: 'translateX(-50%)',
      cursor: 'ns-resize',
    }
  }
  if (axis === 'x' || axis === 'both') {
    handleStyles.right = {
      right: 0,
      width: `${HANDLE_SIZE_PX}px`,
      height: `${HANDLE_BAR_WIDTH_PX}px`,
      top: '50%',
      transform: 'translateY(-50%)',
      cursor: 'ew-resize',
    }
  }
  if (axis === 'both') {
    handleStyles.bottomRight = {
      bottom: 0,
      right: 0,
      width: `${CORNER_HANDLE_SIZE_PX}px`,
      height: `${CORNER_HANDLE_SIZE_PX}px`,
      cursor: 'nwse-resize',
    }
  }

  const handleResizeStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation()
  }, [])

  const handleResizeStopCb = useCallback((_e: MouseEvent | TouchEvent, _dir: ResizeDirection, _ref: HTMLElement, delta: NumberSize) => {
    onResizeStop(id, delta)
  }, [id, onResizeStop])

  const sizeW: number | string = widthPx != null ? widthPx : 'auto'
  const sizeH: number | string = heightPx != null ? heightPx : 'auto'

  return (
    <div
      className="relative self-stretch shrink-0"
      style={{ width: sizeW, height: sizeH }}
    >
      <Resizable
        size={{ width: sizeW, height: sizeH }}
        enable={enable}
        handleComponent={handleComponent}
        handleStyles={Object.keys(handleStyles).length ? handleStyles : undefined}
        bounds="parent"
        minWidth={minWidth}
        minHeight={minHeight}
        onResizeStart={handleResizeStart}
        onResizeStop={handleResizeStopCb}
        className="w-full h-full"
        style={{ position: 'relative' }}
      >
        {children}
      </Resizable>
    </div>
  )
}
