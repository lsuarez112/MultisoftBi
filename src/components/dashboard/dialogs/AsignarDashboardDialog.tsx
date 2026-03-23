import { useEffect, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { LoaderCard } from '@/components/dashboard/cards/LoaderCard'
import { DashboardAssignCard } from '@/components/dashboard/cards/DashboardAssignCard'
import { toCardItem } from '@/lib/api/my-dashboards'
import type { DashboardCardData } from '@/components/dashboard/cards/DashboardCard'
import type { DashboardInfoItem } from '@/lib/api/my-dashboards'

const MIN_SEARCH_LENGTH = 3

interface AsignarDashboardDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSearch: (lookingFor: string) => Promise<void>
  searchResults: DashboardInfoItem[]
  hasMoreSearchResults: boolean
  isSearching: boolean
  isLoadingMore: boolean
  onLoadMore: () => Promise<void>
  onClearSearch: () => void
  /** Al seleccionar un dashboard se cierra esta modal y se abre la de asignar usuarios */
  onSelectDashboard: (dashboard: DashboardCardData) => void
}

export function AsignarDashboardDialog({
  open,
  onOpenChange,
  onSearch,
  searchResults,
  hasMoreSearchResults,
  isSearching,
  isLoadingMore,
  onLoadMore,
  onClearSearch,
  onSelectDashboard,
}: AsignarDashboardDialogProps) {
  const [searchInput, setSearchInput] = useState('')

  useEffect(() => {
    if (!open) setSearchInput('')
  }, [open])

  const showLoaders = isSearching && searchResults.length === 0
  const hasResults = searchResults.length > 0

  const handleSearchClick = () => {
    if (searchInput.trim().length <= MIN_SEARCH_LENGTH) return
    onSearch(searchInput)
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) onClearSearch()
    onOpenChange(nextOpen)
  }

  const handleSelectDashboard = (dashboard: DashboardCardData) => {
    onSelectDashboard(dashboard)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="rounded-bubble sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Asignar dashboard</DialogTitle>
          <DialogDescription>
            Busca un dashboard y asígnalo a los usuarios que necesites.
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
              type="search"
              placeholder="Buscar dashboards..."
              className="pl-9 rounded-bubble"
              aria-label="Buscar dashboards"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearchClick()}
            />
          </div>
          <Button
            type="button"
            variant="default"
            className="rounded-bubble shrink-0"
            onClick={handleSearchClick}
            disabled={searchInput.trim().length <= MIN_SEARCH_LENGTH || isSearching}
          >
            Buscar
          </Button>
        </div>

        <ScrollArea className="h-[320px] w-full">
          <div className="flex flex-col gap-4 py-2 pr-4">
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              {showLoaders &&
                Array.from({ length: 4 }).map((_, i) => (
                  <LoaderCard key={`asignar-placeholder-${i}`} />
                ))}
              {!showLoaders &&
                hasResults &&
                searchResults.map((item) => (
                  <DashboardAssignCard
                    key={item.id}
                    dashboard={toCardItem(item)}
                    onSelect={handleSelectDashboard}
                  />
                ))}
            </div>
            {!showLoaders && hasResults && hasMoreSearchResults && (
              <Button
                type="button"
                variant="outline"
                className="w-full rounded-bubble gap-2"
                onClick={onLoadMore}
                disabled={isLoadingMore}
                aria-label="Cargar más resultados"
              >
                {isLoadingMore ? (
                  <span className="text-sm">Cargando…</span>
                ) : (
                  <>
                    <Plus className="size-4" />
                    <span>Cargar más</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </ScrollArea>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => handleOpenChange(false)} className="rounded-bubble">
            Cancelar
          </Button>
          <Button className="rounded-bubble" onClick={() => handleOpenChange(false)}>
            Asignar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
