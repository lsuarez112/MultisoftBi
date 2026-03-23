'use client'

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Star, MoreVertical } from 'lucide-react'
import { toast } from 'sonner'
import { API } from '@/lib/api'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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

export type DashboardStatus = 'published' | 'draft' | 'archived'

export const STATUS_LABELS: Record<DashboardStatus, string> = {
  published: 'Publicado',
  draft: 'Borrador',
  archived: 'Archivado',
}

export const STATUS_VARIANTS: Record<DashboardStatus, 'success' | 'warning' | 'secondary'> = {
  published: 'success',
  draft: 'warning',
  archived: 'secondary',
}

export interface DashboardCardData {
  id: string
  titulo: string
  descripcion?: string
  modificado?: string
  updatedAt?: string
  status: DashboardStatus
  isFavorite?: boolean
}

interface DashboardCardProps {
  dashboard: DashboardCardData
  className?: string
}

export function DashboardCard({ dashboard, className }: DashboardCardProps) {
  const navigate = useNavigate()
  const toggleFavorite = useDashboardsStore((s) => s.toggleFavorite)
  const [isFavoriting, setIsFavoriting] = useState(false)
  const favorito = dashboard.isFavorite ?? false

  const handleCardClick = () => {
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
      console.error('[DashboardCard] Error al actualizar favorito:', err)
      toast.error('No se pudo actualizar el favorito')
    } finally {
      setIsFavoriting(false)
    }
  }

  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={(e) => e.key === 'Enter' && handleCardClick()}
      className={cn(
        'cursor-pointer rounded-bubble transition-colors hover:bg-muted/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring hover:border-blue-400',
        className
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-2">
        <div className="flex-1 min-w-0">
          <CardTitle className="font-semibold truncate">{dashboard.titulo}</CardTitle>
          {dashboard.descripcion && (
            <CardDescription className="mt-1 line-clamp-2">
              {dashboard.descripcion}
            </CardDescription>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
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
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        {dashboard.modificado && (
          <p className="text-xs text-muted-foreground">{dashboard.modificado}</p>
        )}
        <Badge variant={STATUS_VARIANTS[dashboard.status]} className="shrink-0">
          {STATUS_LABELS[dashboard.status]}
        </Badge>
      </CardContent>
    </Card>
  )
}
