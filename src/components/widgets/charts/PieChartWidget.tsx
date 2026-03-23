"use client"

import { PieChart as PieChartIcon } from "lucide-react"
import { Pie, PieChart } from "recharts"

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

export interface PieChartWidgetProps {
  /** Datos del reporte (mismo formato para todos los widgets). */
  data?: WidgetData
  /** Config del componente: título, descripción, eje X (categorías/porciones), ejes Y (usa la primera métrica como valor). */
  config?: ChartWidgetConfig
}

export function PieChartWidget({ data = [], config }: PieChartWidgetProps) {
  const hasData = Boolean(data?.length)
  const hasXAxis = Boolean(config?.xAxis?.trim())
  const hasYAxis = Boolean(config?.yAxis?.length)

  if (!hasData || !hasXAxis || !hasYAxis) {
    const missing: string[] = []
    if (!hasData) missing.push("origen de datos")
    if (!hasXAxis) missing.push("categorías para las porciones")
    if (!hasYAxis) missing.push("al menos una métrica como valor")

    return (
      <Card className="flex h-full w-full min-h-[300px] border-dashed overflow-hidden">
        <Empty className="h-full min-h-[280px] w-full border-0 border-border border-dashed rounded-none">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PieChartIcon className="size-6" />
            </EmptyMedia>
            <EmptyTitle>No se puede mostrar el gráfico de torta</EmptyTitle>
            <EmptyDescription>Falta: {missing.join(", ")}.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="max-w-sm text-left">
            <ul className="list-inside list-disc text-muted-foreground text-xs space-y-1">
              {!hasData && (
                <li>Falta origen de datos.</li>
              )}
              {!hasXAxis && (
                <li>Falta el campo que define cada porción (ej. categoría, nombre).</li>
              )}
              {!hasYAxis && (
                <li>Falta al menos una métrica como valor de cada porción.</li>
              )}
            </ul>
          </EmptyContent>
        </Empty>
      </Card>
    )
  }

  const cfg = config as ChartWidgetConfig & { xAxis: string; yAxis: string[] }
  const nameKey = cfg.xAxis ?? ""
  const dataKey = (cfg.yAxis ?? []).find((k): k is string => k != null && k !== "") ?? ""

  const uniqueNames = [
    ...new Set(
      data.map((r) => String(r[nameKey] ?? "").trim()).filter(Boolean)
    ),
  ]

  const colorMap = { ...getChartColorsForSeries(uniqueNames), ...(cfg.colors ?? {}) }
  const dynamicChartConfig = uniqueNames.reduce((acc, name) => {
    acc[name] = {
      label: name,
      color: colorMap[name] ?? "var(--muted-foreground)",
    }
    return acc
  }, {} as ChartConfig)

  const pieData = data.map((row) => ({
    ...row,
    fill: `var(--color-${String(row[nameKey] ?? "").trim()})`,
  }))

  return (
    <Card className="flex flex-col h-full w-full min-w-0">
      <CardHeader className="pb-0">
        {cfg.title && <CardTitle>{cfg.title}</CardTitle>}
        {cfg.description && <CardDescription>{cfg.description}</CardDescription>}
      </CardHeader>

      <CardContent className="flex-1 min-w-0 pb-0">
        <ChartContainer
          config={dynamicChartConfig}
          className="w-full min-w-0 aspect-square"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie data={pieData} dataKey={dataKey} nameKey={nameKey} />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
