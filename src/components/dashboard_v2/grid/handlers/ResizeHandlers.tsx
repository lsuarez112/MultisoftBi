import type { ResizeHandleAxis } from 'react-grid-layout'
import React from 'react'

import { cn } from '@/lib/utils'

/**
 * Handle personalizado para resize de react-resizable (vía react-grid-layout v2).
 * Buscamos minimizar la UI para que no se vea la “esquina” diagonal.
 */
export function resizeHandleComponent(axis: ResizeHandleAxis, ref: React.Ref<HTMLElement>) {
  const isE = axis === 'e'
  const isS = axis === 's'

  return (
    <div
      ref={ref as any}
      className={cn(
        'react-resizable-handle',
        isE && 'react-resizable-handle-e',
        isS && 'react-resizable-handle-s'
      )}
      style={{
        backgroundImage: 'none',
        background: 'transparent',
        padding: 0,
        borderRadius: 9999,
        ...(isE
          ? {
              top: '50%',
              right: 0,
              marginTop: -18,
              transform: 'none',
              cursor: 'ew-resize',
              width: 6,
              height: 36,
            }
          : null),
        ...(isS
          ? {
              left: '50%',
              bottom: 0,
              marginLeft: -18,
              transform: 'none',
              cursor: 'ns-resize',
              width: 36,
              height: 6,
            }
          : null),
      }}
    />
  )
}

