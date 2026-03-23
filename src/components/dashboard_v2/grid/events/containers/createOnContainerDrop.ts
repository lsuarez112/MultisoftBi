import type React from 'react'
import type { LayoutItem } from 'react-grid-layout'

import { getWidgetDropData } from './getWidgetDropData'

type AddToContainerFn = (
  containerId: string,
  widgetKind: 'CHART' | 'CONTAINER',
  widgetKey?: string,
  item?: Partial<LayoutItem>
) => void

export function createOnContainerDrop(
  containerId: string,
  addToContainer: AddToContainerFn,
  setIsOverContainer: (value: boolean) => void
) {
  return (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.currentTarget.style.borderColor = ''
    setIsOverContainer(false)

    const dt = e.dataTransfer
    const { widgetKind, widgetKey } = getWidgetDropData(dt)

    // Por requerimiento inicial: solo CHART puede ingresar al contenedor.
    if (widgetKind !== 'CHART') return

    addToContainer(containerId, widgetKind, widgetKey)
  }
}

