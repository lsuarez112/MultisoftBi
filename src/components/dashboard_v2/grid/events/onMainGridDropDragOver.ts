export function onMainGridDropDragOver(e: any) {
  const clientX = e?.clientX ?? e?.nativeEvent?.clientX
  const clientY = e?.clientY ?? e?.nativeEvent?.clientY

  if (typeof clientX === 'number' && typeof clientY === 'number') {
    const hovered = document.elementFromPoint(clientX, clientY)
    const container = hovered?.closest?.('.row-rgl-test-container') as HTMLElement | null

    document.querySelectorAll('.row-rgl-test-container').forEach((el) => {
      ;(el as HTMLElement).style.borderColor = ''
    })
    
    if (container) {
      container.style.borderColor = 'rgba(239, 68, 68, 0.85)'
      // eslint-disable-next-line no-console
      console.log('[MainGrid] Estoy dragueando algo sobre este contenedor')
    }
  }

  // eslint-disable-next-line no-console
  console.log('[MainGrid] onDropDragOver(rgl)', {
    textPlain: e?.dataTransfer?.getData?.('text/plain'),
  })
}

