import { TrendingUp, TrendingDown } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

interface KpiWidgetProps {
  value: number | string
  trend?: number
  trendLabel?: string
}

export function KpiWidget({ value, trend, trendLabel }: KpiWidgetProps) {
  const isPositive = trend !== undefined && trend >= 0
  const trendColor = isPositive ? 'text-green-600' : 'text-red-600'
  const TrendIcon = isPositive ? TrendingUp : TrendingDown

  return (
    <Card className="w-full h-full flex flex-col">
      <CardContent className="flex-1 flex flex-col justify-center items-center space-y-4 p-6">
        {/* Título pequeño (opcional, se puede pasar como prop) */}
        
        {/* Número gigante */}
        <div className="text-5xl font-bold text-slate-900">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>

        {/* Indicador de tendencia */}
        {trend !== undefined && (
          <div className={`flex items-center space-x-1 ${trendColor}`}>
            <TrendIcon className="h-4 w-4" />
            <span className="text-sm font-medium">
              {isPositive ? '+' : ''}
              {trend.toFixed(1)}%
            </span>
            {trendLabel && (
              <span className="text-xs text-muted-foreground ml-1">
                {trendLabel}
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
