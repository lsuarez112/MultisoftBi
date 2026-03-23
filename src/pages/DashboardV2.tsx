import { useEffect, useRef, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

import { Actions } from '@/components/dashboard_v2/layout/actions'
import { Cover } from '@/components/dashboard_v2/layout/cover'
import { Loader } from '@/components/dashboard_v2/layout/loader'
import { MainGrid } from '@/components/dashboard_v2/grid/main/main-grid'
import { WidgetCatalog } from '@/components/dashboard_v2/catalog/catalog'
import { Modals } from '@/components/dashboard_v2/modals/modals'
import { useDashboardStore } from '@/store/useDashboardStore'
import { getDashboardById } from '@/lib/api/dashboard'
import type { Layout, LayoutItem } from 'react-grid-layout'

const DASHBOARD_ID = 'DASH-001'

export default function DashboardV2() {
  const queryClient = useQueryClient()
  const {
    layouts,
    isEditMode,
    isCatalogDragging,
    setEditMode,
    setDashboardData,
    saveDashboard,
    clearDashboard,
    onWidgetDrop,
    setLayouts,
  } = useDashboardStore()
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [clearBoardDialogOpen, setClearBoardDialogOpen] = useState(false)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['dashboard', DASHBOARD_ID],
    queryFn: () => getDashboardById(DASHBOARD_ID),
    staleTime: 1000 * 60 * 5,
  })

  const saveMutation = useMutation({
    mutationFn: () => saveDashboard(DASHBOARD_ID),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', DASHBOARD_ID] })
      setEditMode(false)
    },
  })

  useEffect(() => {
    if (data) {
      setDashboardData(data as Parameters<typeof setDashboardData>[0] & object)
    }
  }, [data, setDashboardData])

  const hasContent = layouts.default.length > 0
  const hasEditModeChanges = false

  const closeEditMode = () => setEditMode(false)

  const handleCancel = (hasChanges: boolean) => {
    if (hasChanges) setCancelDialogOpen(true)
    else closeEditMode()
  }

  const handleClearBoardConfirm = () => {
    clearDashboard()
    setClearBoardDialogOpen(false)
    closeEditMode()
  }

  const dropInProgressRef = useRef(false)

  const handleLayoutChange = (currentLayout: Layout) => {
    if (isCatalogDragging) return
    // RGL puede disparar onLayoutChange inmediatamente después de onDrop,
    // y si lo aplicamos, podemos sobrescribir el layout que actualizamos en onDrop.
    if (dropInProgressRef.current) {
      dropInProgressRef.current = false
      return
    }
    setLayouts({ default: currentLayout as any })
  }

  const handleDropWidget = (layout: Layout, item: LayoutItem | undefined, event: Event) => {
    if (!item) return
    const dt: DataTransfer | undefined = (event as DragEvent | undefined)?.dataTransfer ?? undefined
    let widgetKindRaw = dt?.getData('widgetKind') || dt?.getData('widgetType') || ''
    let widgetKey = dt?.getData('widgetKey') || ''

    // Fallback robusto: si vienen vacíos, parseamos text/plain (estilo demo).
    if (!widgetKindRaw || !widgetKey) {
      const raw =
        dt?.getData('application/x-dashboard-widget') ||
        dt?.getData('text/plain') ||
        ''
      try {
        const parsed = JSON.parse(raw) as { widgetKind?: string; widgetKey?: string }
        widgetKindRaw = widgetKindRaw || parsed.widgetKind || ''
        widgetKey = widgetKey || parsed.widgetKey || ''
      } catch {
        // noop
      }
    }

    const widgetKind = widgetKindRaw === 'CONTAINER' ? 'CONTAINER' : 'CHART'
    const widgetKeyFinal = widgetKey || undefined

    console.log('[DashboardV2] onDrop(rgl)', {
      widgetKind,
      widgetKey: widgetKeyFinal,
      droppedItem: { i: item.i, x: item.x, y: item.y, w: item.w, h: item.h },
    })

    dropInProgressRef.current = true
    onWidgetDrop(layout as any, item as any, widgetKind, widgetKeyFinal)
  }

  if (isLoading) {
    return <Loader />      
  }

  if (isError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-4">
        <p className="text-sm text-destructive">No se pudo cargar el dashboard.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-bubble border px-3 py-1 text-sm"
        >
          Reintentar
        </button>
      </div>
    )
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-muted/10">
      <header className="flex shrink-0 items-center justify-between border-b border-border bg-background px-4 py-3">
        <h1 className="text-xl font-bold text-foreground">Mi Dashboard (v2)</h1>
        <Actions
          isEditMode={isEditMode}
          hasContent={hasContent}
          onStartEdit={() => setEditMode(true)}
          onSave={() => void saveMutation.mutateAsync()}
          onCancel={() => handleCancel(hasEditModeChanges)}
          onClearBoard={() => setClearBoardDialogOpen(true)}
        />
      </header>

      <Modals
        cancelDialogOpen={cancelDialogOpen}
        setCancelDialogOpen={setCancelDialogOpen}
        clearBoardDialogOpen={clearBoardDialogOpen}
        setClearBoardDialogOpen={setClearBoardDialogOpen}
        onDiscardConfirm={() => {
          setCancelDialogOpen(false)
          closeEditMode()
        }}
        onClearBoardConfirm={handleClearBoardConfirm}
      />

      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <main
          className={cn(
            'flex-1 transition-all duration-300 ease-in-out',
            isEditMode ? 'pr-96' : 'pr-0'
          )}
        >
          <ScrollArea className={cn("h-full", isEditMode ? 'pr-2' : '')}>
            {hasContent || isEditMode ? (
              <MainGrid
                onOpenCatalog={() => setEditMode(true)}
                onLayoutChange={handleLayoutChange}
                onDropWidget={handleDropWidget}
              />
            ) : (
              <Cover onStartEdit={() => setEditMode(true)} />
            )}
          </ScrollArea>
        </main>

        <aside
          className={cn(
            'py-2 absolute right-0 top-0 z-30 h-full w-96 bg-background transition-transform duration-300',
            isEditMode ? 'translate-x-0' : 'translate-x-full'
          )}
          aria-hidden={!isEditMode}
        >
          <WidgetCatalog />
        </aside>
      </div>
    </div>
  )
}
