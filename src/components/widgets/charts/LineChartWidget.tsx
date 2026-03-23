"use client"

import { LineChart as LineChartIcon } from "lucide-react"
import { CartesianGrid, Line, LineChart, XAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyContent,
} from "@/components/ui/empty"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { getChartColorsForSeries } from "@/lib/chartColors"
import type { ChartWidgetConfig, WidgetData } from "../widgetTypes"

export type { ChartWidgetConfig }

export interface LineChartWidgetProps {
  /** Datos del reporte (mismo formato para todos los widgets). */
  data?: WidgetData
  /** Config del componente: título, descripción, eje X, ejes Y, colores. */
  config?: ChartWidgetConfig
}

export function LineChartWidget({ data = [], config }: LineChartWidgetProps) {
  // 1. Validar que tengamos lo mínimo indispensable para graficar
  const hasData = Boolean(data?.length)
  const hasXAxis = Boolean(config?.xAxis?.trim())
  const hasYAxis = Boolean(config?.yAxis?.length)

  if (!hasData || !hasXAxis || !hasYAxis) {
    const missing: string[] = []
    if (!hasData) missing.push("origen de datos")
    if (!hasXAxis) missing.push("categorías para el eje horizontal")
    if (!hasYAxis) missing.push("al menos una métrica para el eje vertical")

    return (
      <Card className="flex h-full w-full min-h-[300px] border-dashed overflow-hidden">
        <Empty className="h-full min-h-[280px] w-full border-0 border-border border-dashed rounded-none">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <LineChartIcon className="size-6" />
            </EmptyMedia>
            <EmptyTitle>No se puede mostrar el gráfico de líneas</EmptyTitle>
            <EmptyDescription>Falta: {missing.join(", ")}.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="max-w-sm text-left">
            <ul className="list-inside list-disc text-muted-foreground text-xs space-y-1">
              {!hasData && (
                <li>Falta origen de datos.</li>
              )}
              {!hasXAxis && (
                <li>Faltan las categorías para el eje horizontal (ej. períodos, nombres).</li>
              )}
              {!hasYAxis && (
                <li>Falta al menos una métrica o valor a representar.</li>
              )}
            </ul>
          </EmptyContent>
        </Empty>
      </Card>
    )
  }

  const cfg = config as ChartWidgetConfig & { xAxis: string; yAxis: string[] }

  const columnLabels = cfg.columnLabels ?? {}
  const yAxisKeys = (cfg.yAxis ?? []).filter((k): k is string => k != null && k !== "")
  const colorMap = { ...getChartColorsForSeries(yAxisKeys), ...(cfg.colors ?? {}) }
  const dynamicChartConfig = yAxisKeys.reduce((acc, key) => {
    const label = columnLabels[key] ?? (key ? key.charAt(0).toUpperCase() + key.slice(1) : key)
    acc[key] = {
      label,
      color: colorMap[key] ?? "var(--muted-foreground)",
    }
    return acc
  }, {} as ChartConfig)

  return (
    <Card className="flex flex-col h-full w-full min-w-0">
      <CardHeader>
        {cfg.title && <CardTitle>{cfg.title}</CardTitle>}
        {cfg.description && <CardDescription>{cfg.description}</CardDescription>}
      </CardHeader>

      <CardContent className="flex-1 min-w-0 pb-0">
        <ChartContainer config={dynamicChartConfig} className="max-h-[350px] w-full min-w-0">
          <LineChart
            accessibilityLayer
            data={data}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey={cfg.xAxis}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent />}
            />

            {/* 3. Mapear dinámicamente las métricas seleccionadas */}
            {yAxisKeys.map((yKey) => (
              <Line
                key={yKey}
                dataKey={yKey}
                type="natural"
                stroke={`var(--color-${yKey})`} // Recharts usa la var CSS generada por ChartContainer
                strokeWidth={2}
                dot={false}
              />
            ))}

          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}