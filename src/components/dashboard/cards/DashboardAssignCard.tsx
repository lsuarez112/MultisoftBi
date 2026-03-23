'use client'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { DashboardCardData } from '@/components/dashboard/cards/DashboardCard'

const STATUS_LABELS: Record<string, string> = {
  published: 'Publicado',
  draft: 'Borrador',
  archived: 'Archivado',
}

const STATUS_VARIANTS: Record<string, 'success' | 'warning' | 'secondary'> = {
  published: 'success',
  draft: 'warning',
  archived: 'secondary',
}

interface DashboardAssignCardProps {
  dashboard: DashboardCardData
  onSelect: (dashboard: DashboardCardData) => void
  className?: string
}

export function DashboardAssignCard({
  dashboard,
  onSelect,
  className,
}: DashboardAssignCardProps) {
  const handleClick = () => {
    onSelect(dashboard)
  }

  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      className={cn(
        'cursor-pointer rounded-bubble transition-colors hover:bg-muted/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring hover:border-blue-400',
        className
      )}
      aria-label={`Asignar dashboard ${dashboard.titulo}`}
    >
      <CardHeader className="space-y-0 pb-2">
        <CardTitle className="font-semibold truncate">{dashboard.titulo}</CardTitle>
        {dashboard.descripcion && (
          <CardDescription className="mt-1 line-clamp-2">
            {dashboard.descripcion}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        {dashboard.modificado && (
          <p className="text-xs text-muted-foreground">{dashboard.modificado}</p>
        )}
        <Badge
          variant={STATUS_VARIANTS[dashboard.status] ?? 'secondary'}
          className="shrink-0"
        >
          {STATUS_LABELS[dashboard.status] ?? dashboard.status}
        </Badge>
      </CardContent>
    </Card>
  )
}
