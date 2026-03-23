import type { Layout, LayoutItem } from 'react-grid-layout'
import type { RefObject } from 'react'

type MoveToMainFn = (containerId: string, widgetId: string) => void

export function createOnContainerItemDragStop(
  containerId: string,
  containerRef: RefObject<HTMLDivElement | null>,
  moveToMain: MoveToMainFn
) {
  return (_layout: Layout, oldItem: LayoutItem, _newItem: LayoutItem, _placeholder: LayoutItem, e: Event) => {
    const mouseEvent = e as MouseEvent
    const root = containerRef.current
    if (!root || typeof mouseEvent.clientX !== 'number' || typeof mouseEvent.clientY !== 'number') return

    const rect = root.getBoundingClientRect()
    const isOutside =
      mouseEvent.clientX < rect.left ||
      mouseEvent.clientX > rect.right ||
      mouseEvent.clientY < rect.top ||
      mouseEvent.clientY > rect.bottom

    if (isOutside) {
      moveToMain(containerId, oldItem.i)
    }
  }
}

