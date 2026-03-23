import type React from 'react'

export function onContainerDragEnter(
  e: React.DragEvent<HTMLDivElement>,
  setIsOverContainer: (value: boolean) => void
) {
  e.preventDefault()
  setIsOverContainer(true)
}

