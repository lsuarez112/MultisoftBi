'use client'

import { useState, useEffect } from 'react'
import { Search } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ActionButton } from '@/components/action-button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { API } from '@/lib/api'
import type { AssigneeItem } from '@/lib/api/my-dashboards'

interface AsignarUsuariosDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  dashboardName: string
  dashboardId: string
}

/**
 * Modal para seleccionar los usuarios que tendrán acceso al dashboard.
 * Obtiene el listado de usuarios con GET /dashboards/assignees.
 */
export function AsignarUsuariosDialog({
  open,
  onOpenChange,
  dashboardName,
  dashboardId,
}: AsignarUsuariosDialogProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [searchInput, setSearchInput] = useState('')
  const [assignees, setAssignees] = useState<AssigneeItem[]>([])
  const [isLoadingAssignees, setIsLoadingAssignees] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!open || !dashboardId) {
      setAssignees([])
      setSelectedIds(new Set())
      return
    }
    let cancelled = false
    setIsLoadingAssignees(true)
    API.dashboards
      .assignees(dashboardId)
      .then((res) => {
        if (!cancelled) {
          const list = res.users ?? []
          list.sort((a, b) => {
            if (a.numberId === -1) return -1
            if (b.numberId === -1) return 1
            return a.numberId - b.numberId
          })
          setAssignees(list)
          const initiallySelected = new Set(
            list.filter((u) => u.isAssignee).map((u) => String(u.numberId))
          )
          setSelectedIds(initiallySelected)
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingAssignees(false)
      })
    return () => {
      cancelled = true
    }
  }, [open, dashboardId])

  const userKey = (user: AssigneeItem) => String(user.numberId)

  const toggleUser = (key: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const handleAsignar = async () => {
    if (selectedIds.size === 0) return
    const userNumbers = Array.from(selectedIds).map((key) => parseInt(key, 10))
    setIsSubmitting(true)
    try {
      await API.dashboards.assignments(dashboardId, userNumbers)
      toast.success('Asignación guardada')
      onOpenChange(false)
    } catch (err) {
      console.error('[AsignarUsuariosDialog] Error al asignar:', err)
      toast.error('No se pudo guardar la asignación')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-bubble sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Asignar usuarios</DialogTitle>
          <DialogDescription>
            Selecciona los usuarios que podrán acceder al dashboard{' '}
            <span className="font-medium text-foreground">&quot;{dashboardName}&quot;</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            type="search"
            placeholder="Buscar usuarios..."
            className="pl-9 rounded-bubble"
            aria-label="Buscar usuarios"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <ScrollArea className="h-[240px] border-b border-border">
          <div className="py-2">
            {isLoadingAssignees ? (
              <p className="px-3 py-4 text-sm text-muted-foreground">
                Cargando usuarios…
              </p>
            ) : (
              assignees.map((user) => (
                <label
                  key={userKey(user)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors hover:bg-muted/60',
                    selectedIds.has(userKey(user)) && 'bg-muted/40'
                  )}
                >
                  <Checkbox
                    checked={selectedIds.has(userKey(user))}
                    onCheckedChange={() => toggleUser(userKey(user))}
                    aria-label={`Seleccionar ${user.displayName}`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{user.displayName}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user.numberId === -1
                        ? 'Backdoor'
                        : `#${user.numberId} · ${[user.firstName, user.lastName].filter(Boolean).join(' ').trim() || user.displayName}`}
                    </p>
                  </div>
                </label>
              ))
            )}
          </div>
        </ScrollArea>        

        {selectedIds.size > 0 && (
          <p className="text-sm text-muted-foreground">
            {selectedIds.size} usuario{selectedIds.size !== 1 ? 's' : ''} seleccionado
            {selectedIds.size !== 1 ? 's' : ''}
          </p>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-bubble"
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <ActionButton
            className="rounded-bubble"
            onClick={handleAsignar}
            disabled={selectedIds.size === 0}
            loading={isSubmitting}
          >
            {isSubmitting ? 'Guardando…' : 'Asignar'}
          </ActionButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
