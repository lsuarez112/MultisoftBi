import type React from 'react'

export function onContainerDragLeave(
  e: React.DragEvent<HTMLDivElement>,
  setIsOverContainer: (value: boolean) => void
) {
  e.preventDefault()
  e.currentTarget.style.borderColor = ''
  setIsOverContainer(false)
}

