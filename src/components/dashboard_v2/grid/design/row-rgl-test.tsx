import ReactGridLayout from 'react-grid-layout'
import type { Layout } from 'react-grid-layout'
import { useEffect, useMemo, useRef, useState } from 'react'

import type { DesignWidgetCardProps } from '@/components/dashboard_v2/catalog/types'
import { useDashboardStore } from '@/store/useDashboardStore'
import { WidgetHandlers } from '../handlers/WidgetHandlers'
import { createOnContainerDrop } from '../events/containers/createOnContainerDrop'
import { createOnContainerItemDragStop } from '../events/containers/createOnContainerItemDragStop'
import { createOnContainerLayoutChange } from '../events/containers/createOnContainerLayoutChange'
import { createOnContainerDropDragOver } from '../events/containers/createOnContainerDropDragOver'
import { onContainerDragEnter } from '../events/containers/onContainerDragEnter'
import { onContainerDragLeave } from '../events/containers/onContainerDragLeave'

function getInitialChildLayout(containerId: string): Layout {
  return [
    { i: `${containerId}-inner-1`, x: 0, y: 0, w: 3, h: 4, static: false },
    { i: `${containerId}-inner-2`, x: 3, y: 0, w: 3, h: 4, static: false },
  ]
}

export function ROW_RGL_TEST_CARD({ label, widgetId }: DesignWidgetCardProps) {
  const containerRootRef = useRef<HTMLDivElement | null>(null)
  const [isOverContainer, setIsOverContainer] = useState(false)
  const [nestedWidth, setNestedWidth] = useState(420)

  const {
    isEditMode,
    layouts,
    containerLayouts,
    ensureContainerLayout,
    setContainerLayout,
    addWidgetToContainerLayout,
    moveContainerWidgetToMain,
  } = useDashboardStore()

  useEffect(() => {
    ensureContainerLayout(widgetId, getInitialChildLayout(widgetId) as any)
  }, [ensureContainerLayout, widgetId])

  const nestedLayout = containerLayouts[widgetId] ?? getInitialChildLayout(widgetId)
  const parentGridItem = layouts.default.find((item) => item.i === widgetId)
  const nestedCols = Math.max(1, Math.floor(parentGridItem?.w ?? 6))

  useEffect(() => {
    const node = containerRootRef.current
    if (!node) return

    const update = () => setNestedWidth(Math.max(1, Math.floor(node.getBoundingClientRect().width)))
    update()

    const ro = new ResizeObserver(update)
    ro.observe(node)

    return () => ro.disconnect()
  }, [])

  const onDropToContainer = useMemo(
    () => createOnContainerDrop(widgetId, addWidgetToContainerLayout, setIsOverContainer),
    [widgetId, addWidgetToContainerLayout]
  )
  const onNestedLayoutChange = useMemo(
    () => createOnContainerLayoutChange(widgetId, setContainerLayout as any),
    [widgetId, setContainerLayout]
  )
  const onNestedItemDragStop = useMemo(
    () => createOnContainerItemDragStop(widgetId, containerRootRef, moveContainerWidgetToMain),
    [widgetId, moveContainerWidgetToMain]
  )
  const onNestedDropDragOver = useMemo(
    () => createOnContainerDropDragOver(containerRootRef, setIsOverContainer),
    []
  )

  return (
    <div className="group relative h-full w-full">
      {isEditMode && <WidgetHandlers />}

      <div
        ref={containerRootRef}
        aria-label={`${label}-${widgetId}`}
        className="row-rgl-test-container relative h-full w-full"
        onDragEnter={(e) => onContainerDragEnter(e, setIsOverContainer)}
        onDragLeave={(e) => onContainerDragLeave(e, setIsOverContainer)}
        onDrop={onDropToContainer}
      >
        {isEditMode && isOverContainer && (
          <div className="pointer-events-none absolute inset-0 z-20 border border-dashed border-red-500/60 bg-red-500/5" />
        )}
        <ReactGridLayout
          layout={nestedLayout as any}
          onLayoutChange={onNestedLayoutChange}
          onDragStop={onNestedItemDragStop as any}
          onDropDragOver={onNestedDropDragOver as any}
          width={nestedWidth}
          gridConfig={{
            cols: nestedCols,
            rowHeight: 15,
            margin: [8, 8],
            containerPadding: [0, 0],
          }}
          dragConfig={{ enabled: isEditMode, bounded: false }}
          resizeConfig={{ enabled: isEditMode }}
          dropConfig={{ enabled: false }}
        >
          {nestedLayout.map((child) => (
            <div key={child.i} className="flex h-full w-full items-center justify-center rounded border border-slate-400/50 bg-slate-50/80 text-[11px] font-mono text-slate-700">
              {child.i}
            </div>
          ))}
        </ReactGridLayout>
      </div>
    </div>
  )
}

