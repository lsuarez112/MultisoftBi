import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { X } from 'lucide-react'
import { useGridStore } from '@/store/useGridStore'
import { TableWidget } from './charts/TableWidget'
import { AreaChartWidget } from './charts/AreaChartWidget'
import { KpiWidget } from './charts/KpiWidget'
import type { WidgetType } from '@/store/useGridStore'

interface SmartWidgetProps {
  widgetId: string
  type: WidgetType
  title: string
  data?: unknown
}

// TODO: reimplementar eliminación con el modelo actual de gridItems + gridNodeProps
export function SmartWidget({ widgetId: _widgetId, type, title, data }: SmartWidgetProps) {
  const { isEditMode } = useGridStore()

  const renderWidget = () => {
    switch (type) {
      case 'table':
        return <TableWidget />
      case 'chart': {
        const chartPayload = data as
          | { chartType?: 'bar' | 'line' | 'area'; rows?: unknown[]; description?: string }
          | { name: string; value: number }[]
        const isAreaConfig =
          chartPayload &&
          typeof chartPayload === 'object' &&
          !Array.isArray(chartPayload) &&
          'chartType' in chartPayload
        const chartType = isAreaConfig
          ? ((chartPayload as { chartType?: string }).chartType as 'bar' | 'line' | 'area') || 'bar'
          : 'bar'
        const chartData = isAreaConfig
          ? ((chartPayload as { rows?: unknown[] }).rows ?? [])
          : ((chartPayload as { name: string; value: number }[]) || [])
        const description = isAreaConfig
          ? (chartPayload as { description?: string }).description
          : undefined
        return (
          <AreaChartWidget
            data={chartData}
            type={chartType}
            dataKey="value"
            xAxisKey="name"
            title={title}
            description={description}
          />
        )
      }
      case 'kpi':
        return (
          <KpiWidget
            value={(data as { value: number | string; trend?: number; trendLabel?: string })?.value || 0}
            trend={(data as { value: number | string; trend?: number; trendLabel?: string })?.trend}
            trendLabel={(data as { value: number | string; trend?: number; trendLabel?: string })?.trendLabel}
          />
        )
      default:
        return (
          <div className="text-center text-muted-foreground">
            Tipo de widget no soportado: {type}
          </div>
        )
    }
  }

  return (
    <Card className="h-full flex flex-col relative">
      {/* Botón de eliminar (solo en modo edición) */}
      {isEditMode && (
        <Button
          variant="destructive"
          size="icon"
          className="absolute top-2 right-2 z-10 h-6 w-6"
          disabled
        >
          <X className="h-4 w-4" />
        </Button>
      )}

      {/* Header */}
      <CardHeader className="pb-3">
        <CardTitle>{title}</CardTitle>
      </CardHeader>

      <Separator />

      {/* Content */}
      <CardContent className="flex-1 min-h-0">
        <ScrollArea className="h-full">
          {renderWidget()}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
