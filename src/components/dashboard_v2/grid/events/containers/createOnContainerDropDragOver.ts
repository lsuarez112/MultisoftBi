import type { RefObject } from 'react'

export function createOnContainerDropDragOver(
  containerRef: RefObject<HTMLDivElement | null>,
  setIsOverContainer: (value: boolean) => void
) {
  return (_e: unknown) => {
    const node = containerRef.current
    if (node) {
      node.style.borderColor = 'rgba(239, 68, 68, 0.85)'
    }
    setIsOverContainer(true)
  }
}

