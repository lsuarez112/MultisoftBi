"use client"

import { forwardRef, useEffect, useImperativeHandle } from "react"
import {
  AreaChart,
  ChartColumnIncreasing,
  Gauge,
  LineChart,
  PieChart,
  Table2,
} from "lucide-react"
import type { QueriesConfigColumn } from "@/lib/api/queries"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  createDefaultWidgetConfig,
  WidgetConfigBase,
  type SQLConfigShape,
  type WidgetConfig,
  type WidgetType,
} from "@/lib/widgetModels"
import { useQueriesStore } from "@/store/useQueriesStore"

const INPUT_STYLE = "rounded-[1rem] [clip-path:inset(0_round_1rem)]"

/** Resultado de validar al guardar. */
export interface ValidateAndGetValuesResult {
  data: SQLConfigShape | null
  errorMessage?: string
}

/** Ref del formulario: getValues / validateAndGetValues para Ejecutar y Guardar. */
export interface ComponentConfigFormRef {
  getValues: () => SQLConfigShape
  validateAndGetValues: () => Promise<ValidateAndGetValuesResult>
}

const EMPTY_COLUMN_NAMES: QueriesConfigColumn[] = []

const CHART_TYPE_OPTIONS: { value: WidgetType; label: string; icon: typeof LineChart }[] = [
  { value: "line", label: "Línea", icon: LineChart },
  { value: "area", label: "Área", icon: AreaChart },
  { value: "bar", label: "Barras", icon: ChartColumnIncreasing },
  { value: "table", label: "Tabla", icon: Table2 },
  { value: "pie", label: "Pie", icon: PieChart },
  { value: "kpi", label: "Card KPI", icon: Gauge },
]

const VALID_TYPES: WidgetType[] = ["line", "area", "bar", "table", "pie", "kpi"]

function defaultSQLShape(_queryId?: string): SQLConfigShape {
  return {
    name: "",
    type: "table",
    title: "",
    description: "",
    xAxis: "",
    yAxis: [],
    columns: [],
    colors: {},
  }
}

function columnLabel(col: QueriesConfigColumn) {
  return (col.settings?.name ?? col.name) || col.name
}

/** Valida la config y devuelve mensaje de error si aplica. */
function validateForSave(config: SQLConfigShape): string | null {
  const name = (config.name ?? "").trim()
  if (!name) return "El nombre informativo del componente es obligatorio"
  if (config.type === "table") {
    if (!config.columns?.length) return "Debe seleccionar al menos una columna para la tabla"
  } else if (config.type !== "kpi") {
    if (!config.xAxis?.trim()) return "Debe seleccionar un campo para el Eje X"
    if (!config.yAxis?.length) return "Debe seleccionar al menos una métrica para el Eje Y"
  }
  return null
}

// --- Form: bloques por tipo ---

function useEditingWidget(): [WidgetConfig | null, (partial: Record<string, unknown>) => void] {
  const editingWidgetConfig = useQueriesStore((s) => s.editingWidgetConfig)
  const updateWidgetProperties = useQueriesStore((s) => s.updateWidgetProperties)
  const setEditingWidgetConfig = useQueriesStore((s) => s.setEditingWidgetConfig)
  const selectedQueryId = useQueriesStore((s) => s.selectedQueryId)
  const widgetId = "editing"

  const handlePropertyChange = (partial: Record<string, unknown>) => {
    if (editingWidgetConfig) {
      updateWidgetProperties(widgetId, partial)
    } else if (selectedQueryId) {
      const type = (partial.type as WidgetType) ?? "table"
      const fresh = createDefaultWidgetConfig(type, selectedQueryId, widgetId, (partial.name as string) ?? "")
      const merged = fresh.cloneWithProperties(partial)
      setEditingWidgetConfig(merged)
    }
  }

  return [editingWidgetConfig, handlePropertyChange]
}

export interface ComponentConfigFormProps {
  /** Valores importados (al elegir componente del dropdown); se aplican al store. */
  importedValues?: SQLConfigShape | null
  /** Notifica al padre los valores actuales (para Editar/Borrar). */
  onFormChange?: (values: SQLConfigShape) => void
}

export const ComponentConfigForm = forwardRef<ComponentConfigFormRef, ComponentConfigFormProps>(
  function ComponentConfigForm({ importedValues = null, onFormChange }, ref) {
    const columnNames = useQueriesStore((s) => s.config?.columnNames ?? EMPTY_COLUMN_NAMES)
    const selectedQueryId = useQueriesStore((s) => s.selectedQueryId)
    const setEditingWidgetConfig = useQueriesStore((s) => s.setEditingWidgetConfig)
    const [editingWidget, handlePropertyChange] = useEditingWidget()

    // Sembrar desde importedValues (componente seleccionado del dropdown)
    useEffect(() => {
      if (importedValues == null || !selectedQueryId) return
      const type = VALID_TYPES.includes(importedValues.type as WidgetType) ? importedValues.type : "table"
      const config = WidgetConfigBase.fromSQLConfig(
        { ...importedValues, type },
        selectedQueryId
      ) as WidgetConfig
      if (config) setEditingWidgetConfig(config)
    }, [importedValues, selectedQueryId, setEditingWidgetConfig])

    // Inicializar config por defecto al seleccionar otro reporte (o el primero)
    useEffect(() => {
      if (!selectedQueryId?.trim()) return
      const current = editingWidget
      if (current?.queryId === selectedQueryId) return
      setEditingWidgetConfig(createDefaultWidgetConfig("table", selectedQueryId, "editing", ""))
    }, [selectedQueryId, editingWidget?.queryId, setEditingWidgetConfig])

    // Notificar al padre cambios (para dropdown Editar/Borrar)
    useEffect(() => {
      if (!onFormChange) return
      const sql = editingWidget?.toSQLConfig() ?? defaultSQLShape(selectedQueryId ?? "")
      onFormChange(sql)
    }, [editingWidget, selectedQueryId, onFormChange])

    // Ref: getValues / validateAndGetValues
    useImperativeHandle(
      ref,
      () => ({
        getValues: () => editingWidget?.toSQLConfig() ?? defaultSQLShape(selectedQueryId ?? ""),
        validateAndGetValues: async (): Promise<ValidateAndGetValuesResult> => {
          const data = editingWidget?.toSQLConfig() ?? defaultSQLShape(selectedQueryId ?? "")
          const error = validateForSave(data)
          if (error) return { data: null, errorMessage: error }
          return { data }
        },
      }),
      [editingWidget, selectedQueryId]
    )

    const type = editingWidget?.type ?? "table"
    const sql = editingWidget?.toSQLConfig() ?? defaultSQLShape(selectedQueryId ?? "")

    return (
      <div className="flex flex-col gap-4" style={{ clipPath: "inset(0 round 1rem)" }}>
        <div className="generales space-y-4">
          <div className="space-y-2">
            <Label htmlFor="component-name">Nombre informativo</Label>
            <Input
              id="component-name"
              value={sql.name ?? ""}
              onChange={(e) => handlePropertyChange({ name: e.target.value })}
              placeholder="Nombre del componente (para identificar en listados)"
              className={INPUT_STYLE}
            />
          </div>

          <div className="space-y-2">
            <div className="block text-sm font-medium text-foreground">Tipo de representación</div>
            <div className="flex flex-wrap gap-2">
              {CHART_TYPE_OPTIONS.map(({ value, label, icon: Icon }) => (
                <Button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={type === value}
                  variant={type === value ? "outline" : "ghost"}
                  onClick={() => {
                    if (!selectedQueryId) return
                    const next = createDefaultWidgetConfig(value, selectedQueryId, "editing", sql.name ?? "")
                    const migrated = next.cloneWithProperties({ ...sql } as Record<string, unknown>)
                    setEditingWidgetConfig(migrated)
                  }}
                  className="rounded-[1rem]"
                  size="sm"
                >
                  <Icon className="size-4 shrink-0" /> {label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="component-title">Título del widget</Label>
            <Input
              id="component-title"
              value={sql.title ?? ""}
              onChange={(e) => handlePropertyChange({ title: e.target.value })}
              placeholder="Título de la tarjeta"
              className={INPUT_STYLE}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="component-description">Descripción</Label>
            <Input
              id="component-description"
              value={sql.description ?? ""}
              onChange={(e) => handlePropertyChange({ description: e.target.value })}
              placeholder="Subtítulo o descripción"
              className={INPUT_STYLE}
            />
          </div>
        </div>

        <div className="configuracion-especifica space-y-4">
          {type === "table" && (
            <TableConfigFields
              columns={sql.columns ?? []}
              columnNames={columnNames}
              onPropertyChange={handlePropertyChange}
            />
          )}
          {(type === "line" || type === "area" || type === "bar") && (
            <ChartConfigFields
              xAxis={sql.xAxis ?? ""}
              yAxis={sql.yAxis ?? []}
              columnNames={columnNames}
              onPropertyChange={handlePropertyChange}
            />
          )}
          {type === "pie" && (
            <PieConfigFields
              xAxis={sql.xAxis ?? ""}
              yAxis={sql.yAxis ?? []}
              columnNames={columnNames}
              onPropertyChange={handlePropertyChange}
            />
          )}
          {type === "kpi" && null}
        </div>
      </div>
    )
  }
)

function TableConfigFields({
  columns,
  columnNames,
  onPropertyChange,
}: {
  columns: string[]
  columnNames: QueriesConfigColumn[]
  onPropertyChange: (partial: Record<string, unknown>) => void
}) {
  const allNames = columnNames.map((c) => c.name)
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label>Columnas de la tabla</Label>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 rounded-[1rem] text-xs"
            onClick={() => onPropertyChange({ columns: [...allNames] })}
          >
            Seleccionar todas
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 rounded-[1rem] text-xs"
            onClick={() => onPropertyChange({ columns: [] })}
          >
            Quitar todas
          </Button>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {columnNames.map((col) => (
          <label key={col.name} className="flex cursor-pointer items-center gap-2 text-sm">
            <Checkbox
              checked={columns.includes(col.name)}
              onCheckedChange={(checked) => {
                const next = checked
                  ? [...columns, col.name]
                  : columns.filter((x) => x !== col.name)
                onPropertyChange({ columns: next })
              }}
            />
            {columnLabel(col)}
          </label>
        ))}
      </div>
    </div>
  )
}

function ChartConfigFields({
  xAxis,
  yAxis,
  columnNames,
  onPropertyChange,
}: {
  xAxis: string
  yAxis: string[]
  columnNames: QueriesConfigColumn[]
  onPropertyChange: (partial: Record<string, unknown>) => void
}) {
  return (
    <>
      <div className="space-y-2">
        <Label>Eje X (categorías)</Label>
        <Select value={xAxis || undefined} onValueChange={(v) => onPropertyChange({ xAxis: v ?? "" })}>
          <SelectTrigger className={INPUT_STYLE}>
            <SelectValue placeholder="Seleccionar columna" />
          </SelectTrigger>
          <SelectContent>
            {columnNames.map((col) => (
              <SelectItem key={col.name} value={col.name}>
                {columnLabel(col)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Eje Y (métricas)</Label>
        <div className="flex flex-col gap-2">
          {columnNames.map((col) => (
            <label key={col.name} className="flex cursor-pointer items-center gap-2 text-sm">
              <Checkbox
                checked={yAxis.includes(col.name)}
                onCheckedChange={(checked) => {
                  const next = checked ? [...yAxis, col.name] : yAxis.filter((x) => x !== col.name)
                  onPropertyChange({ yAxis: next })
                }}
              />
              {columnLabel(col)}
            </label>
          ))}
        </div>
      </div>
    </>
  )
}

function PieConfigFields({
  xAxis,
  yAxis,
  columnNames,
  onPropertyChange,
}: {
  xAxis: string
  yAxis: string[]
  columnNames: QueriesConfigColumn[]
  onPropertyChange: (partial: Record<string, unknown>) => void
}) {
  const value = yAxis[0] ?? ""
  return (
    <>
      <div className="space-y-2">
        <Label>Categorías (porciones)</Label>
        <Select value={xAxis || undefined} onValueChange={(v) => onPropertyChange({ xAxis: v ?? "" })}>
          <SelectTrigger className={INPUT_STYLE}>
            <SelectValue placeholder="Campo que define cada porción" />
          </SelectTrigger>
          <SelectContent>
            {columnNames.map((col) => (
              <SelectItem key={col.name} value={col.name}>
                {columnLabel(col)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Valor (métrica a representar)</Label>
        <Select
          value={value || undefined}
          onValueChange={(v) => onPropertyChange({ yAxis: v ? [v] : [] })}
        >
          <SelectTrigger className={INPUT_STYLE}>
            <SelectValue placeholder="Seleccionar métrica" />
          </SelectTrigger>
          <SelectContent>
            {columnNames.map((col) => (
              <SelectItem key={col.name} value={col.name}>
                {columnLabel(col)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  )
}
