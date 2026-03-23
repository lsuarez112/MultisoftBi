import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

import { Actions, Cover, Loader, MainGrid, WidgetCatalog, Modals } from '@/components/dashboard_v3'
import { useDashboardStoreV3 } from '@/store/useDashboardStoreV3'
import { getDashboardById } from '@/lib/api/dashboard'

const DASHBOARD_ID = 'DASH-003' // Using a separate ID for V3 to avoid colliding payloads

export default function DashboardV3() {
  const queryClient = useQueryClient()
  const {
    layoutTree,
    isEditMode,
    setEditMode,
    setDashboardData,
    saveDashboard,
    clearDashboard,
  } = useDashboardStoreV3()
  
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [clearBoardDialogOpen, setClearBoardDialogOpen] = useState(false)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['dashboard_v3', DASHBOARD_ID],
    queryFn: () => getDashboardById(DASHBOARD_ID),
    staleTime: 1000 * 60 * 5,
  })

  useEffect(() => {
    if (data) {
      if ((data as any).layoutTree) {
        setDashboardData(data as any)
      }
    }
  }, [data, setDashboardData])

  const saveMutation = useMutation({
    mutationFn: () => saveDashboard(DASHBOARD_ID),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard_v3', DASHBOARD_ID] })
      setEditMode(false)
    },
  })

  // Consider it has content if root has children
  const rootNode = layoutTree.nodes[layoutTree.rootId]
  const hasContent = rootNode ? rootNode.children.length > 0 : false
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
        <h1 className="text-xl font-bold text-foreground">Mi Dashboard (v3)</h1>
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
              <MainGrid />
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
