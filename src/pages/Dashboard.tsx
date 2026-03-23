import { useState, useMemo } from 'react'
import { SquarePen, Trash2 } from 'lucide-react'
import { DragDropProvider } from '@dnd-kit/react'
import {
  handleBeforeDragStart,
  handleDragStart,
  handleDragMove,
  handleDragOver,
  handleDragEnd,
  GridContent,
} from '@/components/dashboard/grid-structure'
import { EmptyDashboardCover } from '@/components/dashboard/layout'
import { WidgetCatalog, CHART_CATALOG_TYPES } from '@/components/dashboard/catalog'
import { DiscardDesignDialog } from '@/components/dashboard/dialogs/DiscardDesignDialog'
import { ClearBoardDialog } from '@/components/dashboard/dialogs/ClearBoardDialog'

import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useGridStore } from '@/store/useGridStore'
import { cn } from '@/lib/utils'

export default function Dashboard() {
  const {
    isEditMode,
    startEditMode,
    saveEditMode,
    cancelEditMode,
    clearBoard,
    orderedRowIds,
    gridItems,
    gridNodeProps,
    setGridStructure,
    setNodeProps,
    editModeSnapshot,
    addWidgetFromCatalog,
  } = useGridStore()
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [clearBoardDialogOpen, setClearBoardDialogOpen] = useState(false)

  const isDashboardEmpty = orderedRowIds.length === 0

  const hasEditModeChanges =
    editModeSnapshot != null &&
    (JSON.stringify(orderedRowIds) !== JSON.stringify(editModeSnapshot.orderedRowIds) ||
      JSON.stringify(gridItems) !== JSON.stringify(editModeSnapshot.gridItems) ||
      JSON.stringify(gridNodeProps) !== JSON.stringify(editModeSnapshot.gridNodeProps))

  const handleSave = () => {
    saveEditMode()
  }

  const handleCancelClick = () => {
    if (hasEditModeChanges) {
      setCancelDialogOpen(true)
    } else {
      saveEditMode()
    }
  }

  const handleCancelConfirm = () => {
    setCancelDialogOpen(false)
    cancelEditMode()
  }

  const handleClearBoardConfirm = () => {
    setClearBoardDialogOpen(false)
    clearBoard()
  }

  const hasContent = orderedRowIds.length > 0

  const placedChartTypes = useMemo(
    () => {
      const types: string[] = []
      for (const p of Object.values(gridNodeProps)) {
        if (p.type && (CHART_CATALOG_TYPES as readonly string[]).includes(p.type)) {
          types.push(p.type)
        }
      }
      return [...new Set(types)]
    },
    [gridNodeProps]
  )

  return (
    <div className="flex h-full flex-col w-full overflow-hidden bg-muted/10">
      <header className="flex shrink-0 items-center justify-between border-b border-border bg-background px-4 py-3">
        <h1 className="text-xl font-bold text-foreground">Mi Dashboard</h1>
        <div className="flex items-center gap-2">
          {isEditMode && (
            <Button
              onClick={() => setClearBoardDialogOpen(true)}
              variant="outline"
              size="icon"
              className="rounded-bubble cursor-pointer text-muted-foreground hover:text-destructive disabled:opacity-50"
              aria-label="Limpiar tablero"
              disabled={!hasContent}
            >
              <Trash2 className="size-4" />
            </Button>
          )}
          {!isEditMode ? (
            <Button
              onClick={startEditMode}
              variant="outline"
              size="icon"
              className="rounded-bubble cursor-pointer"
              aria-label="Editar tablero"
            >
              <SquarePen className="size-4" />
            </Button>
          ) : (
            <>
              <Button
                onClick={handleSave}
                variant="default"
                className="rounded-bubble cursor-pointer"
              >
                Guardar Diseño
              </Button>
              <Button
                onClick={handleCancelClick}
                variant="outline"
                className="rounded-bubble cursor-pointer"
              >
                Cancelar
              </Button>
            </>
          )}
        </div>
      </header>

      <DiscardDesignDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        onConfirm={handleCancelConfirm}
      />

      <ClearBoardDialog
        open={clearBoardDialogOpen}
        onOpenChange={setClearBoardDialogOpen}
        onConfirm={handleClearBoardConfirm}
      />

      <DragDropProvider
        onBeforeDragStart={handleBeforeDragStart}
        onDragStart={handleDragStart}
        onDragMove={handleDragMove}
        onDragOver={(e) => handleDragOver(e)}
        onDragEnd={(e) =>
          handleDragEnd(e, {
            orderedRowIds,
            items: gridItems,
            setGridStructure,
            addWidgetFromCatalog: (input) =>
              addWidgetFromCatalog({
                widgetType: input.widgetType as any,
                label: input.label,
                key: input.key,
                target: input.target,
              }),
          })
        }
      >
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          <ScrollArea
            className={cn('bg-amber-50', 
              'h-full min-h-0 flex-1 p-2 pr-4 transition-[margin-right] duration-300 ease-out',
              isEditMode ? 'mr-96' : 'mr-0'
            )}
          >
            {isDashboardEmpty && !isEditMode ? (
              <div className="flex min-h-full w-full items-center justify-center px-2 py-4">
                <EmptyDashboardCover onStartEdit={startEditMode} />
              </div>
            ) : (
              <GridContent
                gridStructure={{ orderedRowIds, items: gridItems }}
                gridNodeProps={gridNodeProps}
                setNodeProps={setNodeProps}
                className={undefined}
                minHeight="200px"
                isEditMode={isEditMode}
              />
            )}
          </ScrollArea>

          <div
            className={cn(
              'absolute right-0 inset-y-0 z-30 flex w-96 min-h-0 flex-col overflow-hidden bg-background',
              'transition-[transform] duration-300 ease-out',
              isEditMode ? 'translate-x-0' : 'translate-x-full'
            )}
            aria-hidden={!isEditMode}
          >
            <WidgetCatalog placedChartTypes={placedChartTypes} />
          </div>
        </div>
      </DragDropProvider>
    </div>
  )
}
