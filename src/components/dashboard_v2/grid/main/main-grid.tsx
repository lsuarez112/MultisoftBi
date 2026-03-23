import ReactGridLayout from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'

import { cn } from '@/lib/utils'
import { useDashboardStore } from '@/store/useDashboardStore'
import { useContainerWidth } from './useContainerWidth'
import { buildWidgetCard } from './buildWidgetCard'
import { resizeHandleComponent } from '../handlers/ResizeHandlers'

import { onMainGridDragOver } from '../events/onMainGridDragOver'
import { onMainGridDragEnter } from '../events/onMainGridDragEnter'
import { onMainGridDropDragOver } from '../events/onMainGridDropDragOver'
import { createOnMainGridDrop } from '../events/createOnMainGridDrop'
import { createOnMainGridItemMouseEnter } from '../events/createOnMainGridItemMouseEnter'

import type { Layout, LayoutItem } from 'react-grid-layout'

export interface MainGridProps {
  onOpenCatalog?: () => void
  onLayoutChange: (currentLayout: Layout) => void
  onDropWidget: (layout: Layout, item: LayoutItem | undefined, event: Event) => void
}

const MAIN_GRID_COLS = 12
const MAIN_GRID_ROW_HEIGHT = 15
const MAIN_GRID_MARGIN: [number, number] = [8, 8]
const MAIN_GRID_CONTAINER_PADDING: [number, number] = [0, 0]

export function MainGrid(props: MainGridProps) {
  const { onLayoutChange, onDropWidget } = props
  const { width, containerRef, mounted } = useContainerWidth()
  const { layouts, isEditMode, droppingItem, isCatalogDragging, widgetsConfig } = useDashboardStore()

  return (
    <div
      ref={containerRef}
      className="w-full min-h-[500px] relative py-2"
      onDragOver={onMainGridDragOver}
      onDragEnter={onMainGridDragEnter}
    >
      {mounted && width > 0 && (
        <ReactGridLayout
          className={cn(
            // En Firefox, RGL solo procesa dragOver si el target tiene clase "react-grid-layout".
            // Cuando se arrastra desde el catálogo, desactivamos pointer-events en los items
            // para que el target sea el root de la grid y se vea el placeholder.
            isCatalogDragging && '[&_.react-grid-item]:pointer-events-none'
          )}
          layout={layouts.default}
          onLayoutChange={onLayoutChange}
          onDrop={createOnMainGridDrop(onDropWidget)}
          onDropDragOver={onMainGridDropDragOver}
          width={width}
          gridConfig={{
            cols: MAIN_GRID_COLS,
            rowHeight: MAIN_GRID_ROW_HEIGHT,
            margin: MAIN_GRID_MARGIN,
            containerPadding: MAIN_GRID_CONTAINER_PADDING
          }}
          dragConfig={{
            enabled: isEditMode, // Enable dragging (default: true)
            bounded: true, // Keep items within container (default: false)
            handle: ".widget-drag-handle",
            threshold: 3
          }}
          resizeConfig={{
            enabled: isEditMode,
            handles: ['e', 's'],
            handleComponent: resizeHandleComponent
          }}
          dropConfig={{
            enabled: isEditMode,
          }}
          droppingItem={droppingItem}
        >
          {layouts.default.map((w) => (
            <div
              key={w.i}
              className={cn('rounded-bubble border bg-background shadow-sm overflow-hidden')}
              onMouseEnter={createOnMainGridItemMouseEnter(w.i)}
            >
              {buildWidgetCard({
                kind: widgetsConfig[w.i]?.type,
                widgetKey: widgetsConfig[w.i]?.key,
                widgetId: w.i,
              })}
            </div>
          ))}
        </ReactGridLayout>
      )
      }
    </div >
  )
}
