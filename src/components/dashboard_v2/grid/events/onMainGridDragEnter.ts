import type React from 'react'

export function onMainGridDragEnter(e: React.DragEvent<HTMLDivElement>) {
  e.preventDefault()

  const dt = e.dataTransfer
  const widgetKind = dt?.getData('widgetKind') || dt?.getData('widgetType')
  const widgetKey = dt?.getData('widgetKey')

  // eslint-disable-next-line no-console
  console.log('[MainGrid] dragEnter', { widgetKind, widgetKey })
}

