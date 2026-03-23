'use client'

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Star, MoreVertical } from 'lucide-react'
import { toast } from 'sonner'
import { API } from '@/lib/api'
import {
  TableCell,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Spinner } from '@/components/ui/spinner'
import { useDashboardsStore } from '@/store/useMyDashboardsStore'
import { cn } from '@/lib/utils'
import type { DashboardCardData } from '@/components/dashboard/cards/DashboardCard'
import {
  STATUS_LABELS,
  STATUS_VARIANTS,
  type DashboardStatus,
} from '@/components/dashboard/cards/DashboardCard'

interface DashboardTableRowProps {
  dashboard: DashboardCardData
}

export function DashboardTableRow({ dashboard }: DashboardTableRowProps) {
  const navigate = useNavigate()
  const toggleFavorite = useDashboardsStore((s) => s.toggleFavorite)
  const [isFavoriting, setIsFavoriting] = useState(false)
  const favorito = dashboard.isFavorite ?? false

  const handleRowClick = () => {
    navigate(`/dashboard/${dashboard.id}`)
  }

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isFavoriting) return
    setIsFavoriting(true)
    const newFavorite = !favorito
    try {
      await API.dashboards.favorite(dashboard.id, newFavorite)
      toggleFavorite(dashboard.id)
    } catch (err) {
      console.error('[DashboardTableRow] Error al actualizar favorito:', err)
      toast.error('No se pudo actualizar el favorito')
    } finally {
      setIsFavoriting(false)
    }
  }

  return (
    <TableRow
      role="button"
      tabIndex={0}
      onClick={handleRowClick}
      onKeyDown={(e) => e.key === 'Enter' && handleRowClick()}
      className="cursor-pointer"
    >
      <TableCell className="font-medium max-w-[200px]">
        <span className="truncate block">{dashboard.titulo}</span>
      </TableCell>
      <TableCell className="max-w-[280px] text-muted-foreground">
        {dashboard.descripcion ? (
          <span className="line-clamp-2 block">{dashboard.descripcion}</span>
        ) : (
          '—'
        )}
      </TableCell>
      <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
        {dashboard.modificado ?? '—'}
      </TableCell>
      <TableCell>
        <Badge variant={STATUS_VARIANTS[dashboard.status as DashboardStatus]} className="shrink-0">
          {STATUS_LABELS[dashboard.status as DashboardStatus]}
        </Badge>
      </TableCell>
      <TableCell className="w-0 text-right" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-bubble"
            onClick={handleFavoriteClick}
            disabled={isFavoriting}
            aria-label={favorito ? 'Quitar de favoritos' : 'Añadir a favoritos'}
          >
            {isFavoriting ? (
              <Spinner className="size-3" aria-hidden />
            ) : (
              <Star
                className={cn('size-4', favorito && 'fill-amber-400 text-amber-500')}
              />
            )}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-bubble"
                aria-label="Más acciones"
              >
                <MoreVertical className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40 rounded-bubble">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
                  Acciones
                </DropdownMenuLabel>
                <DropdownMenuItem>Editar</DropdownMenuItem>
                <DropdownMenuItem>Exportar</DropdownMenuItem>
                <DropdownMenuItem>Duplicar</DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive focus:text-destructive">
                  Eliminar
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </TableCell>
    </TableRow>
  )
}
