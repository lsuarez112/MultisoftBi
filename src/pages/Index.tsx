import { useMemo, useState, useEffect } from 'react'
import { LayoutGrid, List, Plus, Search } from 'lucide-react'
import type { DashboardCardData } from '@/components/dashboard/cards/DashboardCard'
import { DashboardCard } from '@/components/dashboard/cards/DashboardCard'
import { DashboardTableRow } from '@/components/dashboard/cards/DashboardTableRow'
import { AsignarDashboardDialog } from '@/components/dashboard/dialogs/AsignarDashboardDialog'
import { AsignarUsuariosDialog } from '@/components/dashboard/dialogs/AsignarUsuariosDialog'
import { LoaderCard } from '@/components/dashboard/cards/LoaderCard'
import { NewDashboardCard } from '@/components/dashboard/cards/NewDashboardCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from '@/components/ui/table'
import { useSidebar } from '@/components/ui/sidebar'
import { toCardItem } from '@/lib/api/my-dashboards'
import { useFavoritos, useOtros } from '@/store/useMyDashboardsStore'
import { useDashboardList } from '@/hooks/useDashboardList'

const DASHBOARD_VIEW_STORAGE_KEY = 'dashboard-view-mode'
type ViewMode = 'cards' | 'table'

function getStoredViewMode(): ViewMode {
  try {
    const stored = localStorage.getItem(DASHBOARD_VIEW_STORAGE_KEY)
    if (stored === 'cards' || stored === 'table') return stored
  } catch {
    /* ignore */
  }
  return 'cards'
}

type SortAsignadosBy = 'name' | 'updatedAt'

function sortAsignados(
  list: DashboardCardData[],
  by: SortAsignadosBy
): DashboardCardData[] {
  const copy = [...list]
  if (by === 'name') {
    copy.sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'))
    return copy
  }
  copy.sort((a, b) => {
    const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0
    const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0
    return dateB - dateA
  })
  return copy
}

const SORT_ASIGNADOS_OPTIONS: { value: SortAsignadosBy; label: string }[] = [
  { value: 'name', label: 'Nombre' },
  { value: 'updatedAt', label: 'Fecha de última actualización' },
]

function filterDashboardsBySearch(
  list: DashboardCardData[],
  query: string
): DashboardCardData[] {
  if (!query.trim()) return list
  const q = query.trim().toLowerCase()
  return list.filter(
    (d) =>
      d.titulo.toLowerCase().includes(q) ||
      (d.descripcion?.toLowerCase().includes(q) ?? false)
  )
}

export default function Index() {
  const { state: sidebarState } = useSidebar()
  const {
    isLoadingDashboards,
    searchDashboards,
    searchResults,
    hasMoreSearchResults,
    isSearching,
    isLoadingMore,
    loadMoreSearch,
    clearSearchResults,
  } = useDashboardList()
  const favoritosRaw = useFavoritos()
  const asignadosRaw = useOtros()

  const favoritos = useMemo(() => favoritosRaw.map(toCardItem), [favoritosRaw])
  const asignados = useMemo(() => asignadosRaw.map(toCardItem), [asignadosRaw])

  const [sortAsignadosBy, setSortAsignadosBy] = useState<SortAsignadosBy>('updatedAt')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>(getStoredViewMode)
  const [asignarDialogOpen, setAsignarDialogOpen] = useState(false)
  const [usuariosModalOpen, setUsuariosModalOpen] = useState(false)
  const [selectedDashboard, setSelectedDashboard] = useState<{
    id: string
    titulo: string
  } | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(DASHBOARD_VIEW_STORAGE_KEY, viewMode)
    } catch {
      /* ignore */
    }
  }, [viewMode])

  const asignadosSorted = useMemo(
    () => sortAsignados(asignados, sortAsignadosBy),
    [asignados, sortAsignadosBy]
  )

  const favoritosFiltered = useMemo(
    () => filterDashboardsBySearch(favoritos, searchQuery),
    [favoritos, searchQuery]
  )

  const asignadosFiltered = useMemo(
    () => filterDashboardsBySearch(asignadosSorted, searchQuery),
    [asignadosSorted, searchQuery]
  )

  const SKELETON_COUNT = 3
  const gridColsClass =
    sidebarState === 'collapsed'
      ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-4'
      : 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3'

  const handleSelectDashboardForAssign = (dashboard: DashboardCardData) => {
    setSelectedDashboard({ id: dashboard.id, titulo: dashboard.titulo })
    setAsignarDialogOpen(false)
    setUsuariosModalOpen(true)
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-foreground">Dashboards</h1>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-foreground">Favoritos</h2>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 min-w-[240px] max-w-[420px]">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <Input
                type="search"
                placeholder="Buscar dashboards..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 rounded-bubble bg-white"
                disabled={isLoadingDashboards}
              />
            </div>
            <div className="flex items-center rounded-bubble border border-input bg-white p-1" role="group" aria-label="Vista">
              <Button
                variant={viewMode === 'cards' ? 'secondary' : 'ghost'}
                size="icon"
                className="h-8 w-8 rounded-bubble shrink-0"
                onClick={() => setViewMode('cards')}
                aria-pressed={viewMode === 'cards'}
                aria-label="Vista tarjetas"
              >
                <LayoutGrid className="size-4" />
              </Button>
              <Button
                variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                size="icon"
                className="h-8 w-8 rounded-bubble shrink-0"
                onClick={() => setViewMode('table')}
                aria-pressed={viewMode === 'table'}
                aria-label="Vista tabla"
              >
                <List className="size-4" />
              </Button>
            </div>
            <Button
              variant="default"
              className="rounded-bubble shrink-0 gap-2"
              disabled={isLoadingDashboards}
              onClick={() => setAsignarDialogOpen(true)}
            >
              <Plus className="size-4" />
              Asignar
            </Button>
          </div>
        </div>
        <AsignarDashboardDialog
          open={asignarDialogOpen}
          onOpenChange={setAsignarDialogOpen}
          onSearch={searchDashboards}
          searchResults={searchResults}
          hasMoreSearchResults={hasMoreSearchResults}
          isSearching={isSearching}
          isLoadingMore={isLoadingMore}
          onLoadMore={loadMoreSearch}
          onClearSearch={clearSearchResults}
          onSelectDashboard={handleSelectDashboardForAssign}
        />
        <AsignarUsuariosDialog
          open={usuariosModalOpen}
          onOpenChange={setUsuariosModalOpen}
          dashboardId={selectedDashboard?.id ?? ''}
          dashboardName={selectedDashboard?.titulo ?? ''}
        />
        {viewMode === 'table' ? (
          <div className="rounded-bubble border border-border overflow-hidden bg-white">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[200px]">Nombre</TableHead>
                  <TableHead className="max-w-[280px]">Descripción</TableHead>
                  <TableHead>Última actualización</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="w-0 text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingDashboards
                  ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-muted-foreground text-center py-8">
                          Cargando…
                        </TableCell>
                      </TableRow>
                    )
                  : favoritosFiltered.length === 0
                    ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-muted-foreground text-center py-8">
                          No hay dashboards en favoritos
                        </TableCell>
                      </TableRow>
                    )
                    : favoritosFiltered.map((dash) => (
                        <DashboardTableRow key={dash.id} dashboard={dash as DashboardCardData} />
                      ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className={gridColsClass}>
            {isLoadingDashboards
              ? Array.from({ length: SKELETON_COUNT }).map((_, i) => (
                  <LoaderCard key={`fav-skeleton-${i}`} />
                ))
              : (
                  <>
                    {favoritosFiltered.map((dash) => (
                      <DashboardCard key={dash.id} dashboard={dash as DashboardCardData} />
                    ))}
                    <NewDashboardCard />
                  </>
                )}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-foreground">Mis asignados</h2>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Ordenar por:</span>
            <Select
              value={sortAsignadosBy}
              onValueChange={(v) => setSortAsignadosBy(v as SortAsignadosBy)}
            >
              <SelectTrigger className="w-[220px] rounded-bubble bg-white" disabled={isLoadingDashboards}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_ASIGNADOS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        {viewMode === 'table' ? (
          <div className="rounded-bubble border border-border overflow-hidden bg-white">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[200px]">Nombre</TableHead>
                  <TableHead className="max-w-[280px]">Descripción</TableHead>
                  <TableHead>Última actualización</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="w-0 text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingDashboards
                  ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-muted-foreground text-center py-8">
                          Cargando…
                        </TableCell>
                      </TableRow>
                    )
                  : asignadosFiltered.length === 0
                    ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-muted-foreground text-center py-8">
                          No hay dashboards asignados
                        </TableCell>
                      </TableRow>
                    )
                    : asignadosFiltered.map((dash) => (
                        <DashboardTableRow key={dash.id} dashboard={dash as DashboardCardData} />
                      ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className={gridColsClass}>
            {isLoadingDashboards
              ? Array.from({ length: SKELETON_COUNT }).map((_, i) => (
                  <LoaderCard key={`asig-skeleton-${i}`} />
                ))
              : (
                  <>
                    {asignadosFiltered.map((dash) => (
                      <DashboardCard key={dash.id} dashboard={dash as DashboardCardData} />
                    ))}
                    <NewDashboardCard />
                  </>
                )}
          </div>
        )}
      </section>
    </div>
  )
}
