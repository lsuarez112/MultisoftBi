import type { Layout, LayoutItem } from 'react-grid-layout'

export function createOnMainGridDrop(
  onDropWidget: (layout: Layout, item: LayoutItem | undefined, event: Event) => void
) {
  return (layout: Layout, item: LayoutItem | undefined, event: Event) => {
    const dt = (event as DragEvent | undefined)?.dataTransfer

    // eslint-disable-next-line no-console
    console.log('[MainGrid] onDrop(rgl)', {
      item: item ? { i: item.i, x: item.x, y: item.y, w: item.w, h: item.h } : null,
      widgetKind: dt?.getData('widgetKind') ?? dt?.getData('widgetType') ?? '',
      widgetKey: dt?.getData('widgetKey') ?? '',
      textPlain: dt?.getData('text/plain') ?? '',
      appWidget: dt?.getData('application/x-dashboard-widget') ?? '',
    })

    onDropWidget(layout, item, event)
  }
}

