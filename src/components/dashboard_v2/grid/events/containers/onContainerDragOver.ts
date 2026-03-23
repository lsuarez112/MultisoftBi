import type React from 'react'

export function onContainerDragOver(
  e: React.DragEvent<HTMLDivElement>,
  setIsOverContainer: (value: boolean) => void
) {
  e.preventDefault()
  // eslint-disable-next-line no-console
  console.log('[Container] Estoy dragueando algo sobre este contenedor')
  e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.85)'
  setIsOverContainer(true)
}

