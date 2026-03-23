import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { ActionButton } from "@/components/action-button"
import {
  ComponentConfigForm,
  type ComponentConfigFormRef,
} from "@/components/widgets/builder/ComponentConfigForm"
import { ColumnConfigModal } from "@/components/dataset/ColumnConfigModal"
import { FilterConfigModal } from "@/components/dataset/FilterConfigModal"
import { KeywordModal } from "@/components/dataset/KeywordModal"
import { AreaChartWidget } from "@/components/widgets/charts/AreaChartWidget"
import { BarChartWidget } from "@/components/widgets/charts/BarChartWidget"
import { LineChartWidget } from "@/components/widgets/charts/LineChartWidget"
import { PieChartWidget } from "@/components/widgets/charts/PieChartWidget"
import { TableWidget } from "@/components/widgets/charts/TableWidget"
import { Loader } from "@/components/layout/Loader"
import { NewQueryModal } from "@/components/dataset/NewQueryModal"
import { QuerySelector } from "@/components/dataset/QuerySelector"
import { SqlQueryDrawer } from "@/components/dataset/SqlQueryDrawer"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import {
  FilterBoolean,
  FilterBrowse,
  FilterDate,
  FilterDecimal,
  FilterDrop,
  FilterMultiLine,
  FilterNumber,
  FilterText,
  type FilterOption,
} from "@/components/filters"
import { useQueriesConfig, useQueriesList, useReportComponents, REPORT_COMPONENT_IMPORT_NONE } from "@/hooks/useQueriesList"
import { useQueriesStore } from "@/store/useQueriesStore"
import { useShallow } from "zustand/react/shallow"
import type {
  QueriesConfigColumn,
  QueriesConfigKeyword,
  QueriesDataFilter,
  QueriesDataRecord,
  QueriesItem,
} from "@/lib/api/queries"
import type { KeywordFormData } from "@/components/dataset/KeywordModal"
import type { ComponentBuilderFormValues } from "@/schemas/componentBuilderSchema"
import { getChartColorsForSeries } from "@/lib/chartColors"
import { WidgetConfigBase, widgetConfigToDisplayConfig, type SQLConfigShape } from "@/lib/widgetModels"
import {
  AlignLeft,
  Calendar,
  CaseSensitive,
  ChartSpline,
  ChevronDown,
  Copy,
  Download,
  EllipsisVertical,
  FileCode2,
  Hash,
  LayoutDashboard,
  List,
  MoreHorizontal,
  Percent,
  Pencil,
  Play,
  Plus,
  Save,
  Search,
  Share2,
  Table2,
  ToggleLeft,
  TriangleAlert,
  Trash2,
  Type,
} from "lucide-react"
import { PLACEHOLDER_TEXT } from "@/lib/ui-classes"
import { cn } from "@/lib/utils"

type VistaPrevisualizacion = "query" | "componente"

/** Construye el mapa nombre técnico → nombre para mostrar a partir de la config de columnas. */
function buildColumnLabels(columnNames: QueriesConfigColumn[] | undefined): Record<string, string> {
  if (!columnNames?.length) return {}
  return columnNames.reduce<Record<string, string>>((acc, col) => {
    acc[col.name] = col.settings?.name?.trim() ? col.settings.name : col.name
    return acc
  }, {})
}


/** Icono según tipo de filtro (text, number, boolean, decimal, date, multiLine, drop, browse). */
function getFilterTypeIcon(type: string) {
  const t = (type ?? "").toLowerCase()
  switch (t) {
    case "text":
      return Type
    case "number":
      return Hash
    case "boolean":
      return ToggleLeft
    case "decimal":
      return Percent
    case "date":
      return Calendar
    case "multiline":
      return AlignLeft
    case "drop":
      return ChevronDown
    case "browse":
      return Search
    default:
      return List
  }
}

/** Renderiza el widget según el tipo de componente (data y config vienen del form/report). */
function WidgetByType({
  tipo,
  data,
  config,
}: {
  tipo: "line" | "area" | "bar" | "table" | "pie" | "kpi"
  data?: Record<string, string | number>[]
  config?: { title?: string; description?: string; xAxis?: string; yAxis?: string[]; columns?: string[]; colors?: Record<string, string>; columnLabels?: Record<string, string> }
}) {
  if (tipo === "line") {
    return <LineChartWidget data={data ?? []} config={config} />
  }
  if (tipo === "area") {
    return <AreaChartWidget data={data ?? []} config={config} />
  }
  if (tipo === "bar") {
    return <BarChartWidget data={data ?? []} config={config} />
  }
  if (tipo === "table") {
    return <TableWidget data={data ?? []} config={config} />
  }
  if (tipo === "pie") {
    return <PieChartWidget data={data ?? []} config={config} />
  }
  return (
    <div className="flex h-full min-h-[200px] items-center justify-center rounded-bubble border border-dashed border-border p-6 text-sm text-muted-foreground">
      Tipo «{tipo}» no disponible por ahora.
    </div>
  )
}

const REPORT_ID_PARAM = "reportId"
const COMPONENT_ID_PARAM = "componentId"

function getKeywordOptions(kw: QueriesConfigKeyword): FilterOption[] {
  const fromData = (kw.data?.records ?? []).map((r) => String(r?.[0] ?? "").trim()).filter(Boolean)
  if (fromData.length > 0) return Array.from(new Set(fromData)).map((v) => ({ value: v, label: v }))
  const raw = (kw.options ?? "").trim()
  if (!raw) return []
  const parts = raw.split(/[\n,;]+/g).map((s) => s.trim()).filter(Boolean)
  return Array.from(new Set(parts)).map((v) => ({ value: v, label: v }))
}

/** Construye el array de filtros para POST /queries/data: [{ keyWord, value }, ...]. */
function buildReportFilters(
  keyWords: QueriesConfigKeyword[],
  values: Record<string, unknown>
): QueriesDataFilter[] {
  return keyWords.map((kw) => ({
    keyWord: kw.keyWord,
    value: String(values[kw.keyWord] ?? ""),
  }))
}

export default function Datasets() {
  const [searchParams, setSearchParams] = useSearchParams()
  const hasAppliedReportIdFromUrl = useRef(false)
  const hasRunUrlApplyOnce = useRef(false)
  const componentFormRef = useRef<ComponentConfigFormRef>(null)

  const [selectedQueryId, setSelectedQueryId] = useState<string>("")
  const [vistaPrevisualizacion, setVistaPrevisualizacion] =
    useState<VistaPrevisualizacion>("query")
  const [openSqlDialog, setOpenSqlDialog] = useState(false)
  const queries = useQueriesStore(useShallow((s) => s.queries))
  const setQueries = useQueriesStore((s) => s.setQueries)
  const setConfig = useQueriesStore((s) => s.setConfig)
  const config = useQueriesStore(useShallow((s) => s.config))
  const [lastSavedSql, setLastSavedSql] = useState("")
  const [isSavingAndAnalyzing, setIsSavingAndAnalyzing] = useState(false)
  const [columnConfigModalOpen, setColumnConfigModalOpen] = useState(false)
  const [columnConfigTarget, setColumnConfigTarget] = useState<QueriesConfigColumn | null>(null)
  const [filterConfigModalOpen, setFilterConfigModalOpen] = useState(false)
  const [filterConfigTarget, setFilterConfigTarget] = useState<QueriesConfigKeyword | null>(null)
  const [keywordModalOpen, setKeywordModalOpen] = useState(false)
  /** Si no es null, el modal de palabra clave está en modo edición (keyWord original para PUT). */
  const [keywordModalEditKeyWord, setKeywordModalEditKeyWord] = useState<string | null>(null)
  /** Datos iniciales para editar palabra clave (desde FilterConfigModal). */
  const [keywordModalInitialData, setKeywordModalInitialData] = useState<KeywordFormData | null>(null)
  const [openNewQueryModal, setOpenNewQueryModal] = useState(false)
  /** Si no es null, el modal de query está en modo edición para este reporte. */
  const [queryModalEditId, setQueryModalEditId] = useState<string | null>(null)
  const sqlQuery =
    selectedQueryId && queries.length > 0
      ? (queries.find((q) => q.id === selectedQueryId)?.sqlQuery ?? "")
      : ""
  const [confirmQueryChangeOpen, setConfirmQueryChangeOpen] = useState(false)
  const [pendingQueryId, setPendingQueryId] = useState<string>("")
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  /** Registros del reporte tras «Ejecutar Reporte». null = aún no ejecutado para este reporte. */
  const [reportRecords, setReportRecords] = useState<QueriesDataRecord[] | null>(null)
  const [isExecutingReport, setIsExecutingReport] = useState(false)
  /** Cargando al ejecutar el componente (trae datos del reporte si hace falta). */
  const [isExecutingComponent, setIsExecutingComponent] = useState(false)
  /** True cuando el usuario hace click en «Ejecutar visualización». La visualización del componente solo se muestra si hay componentId en la URL o este es true. */
  const [userExecutedVisualization, setUserExecutedVisualization] = useState(false)
  /** Valores actuales del formulario de componente (para dropdown Editar/Borrar y comparaciones). */
  const [currentFormValues, setCurrentFormValues] = useState<ComponentBuilderFormValues | null>(null)
  const editingWidgetConfig = useQueriesStore((s) => s.editingWidgetConfig)
  const setEditingWidgetConfig = useQueriesStore((s) => s.setEditingWidgetConfig)
  /** Cargando al guardar componente nuevo (POST /queries/components). */
  const [isSavingComponent, setIsSavingComponent] = useState(false)
  /** Diálogo de confirmación para borrar el componente seleccionado. */
  const [confirmDeleteComponentOpen, setConfirmDeleteComponentOpen] = useState(false)
  /** Valores de los filtros dinámicos del reporte (solo UI por ahora). */
  const [dynamicFilterValues, setDynamicFilterValues] = useState<Record<string, unknown>>({})

  const {
    reportComponents,
    isLoadingComponents,
    importFromComponentId,
    setImportFromComponentId,
    importedComponentProperties,
    updateComponent,
    deleteComponent,
    createComponent,
  } = useReportComponents(selectedQueryId ?? undefined)

  const columnLabels = useMemo(
    () => buildColumnLabels(config?.columnNames),
    [config?.columnNames]
  )

  useEffect(() => {
    setDynamicFilterValues({})
  }, [selectedQueryId])

  const {
    isLoadingQueries,
    createReport,
    updateReport,
    saveReportAndRefreshConfig,
    executeReport,
    createColumn,
    updateColumn,
    deleteColumn,
    createKeyword,
    updateKeyword,
    deleteKeyword,
  } = useQueriesList()

  const componentIdFromUrl = searchParams.get(COMPONENT_ID_PARAM)?.trim() ?? ""
  const componentVisualizationActive = Boolean(componentIdFromUrl || userExecutedVisualization)

  const hasPendingComponentChanges =
    editingWidgetConfig != null &&
    currentFormValues != null &&
    JSON.stringify(editingWidgetConfig.toSQLConfig()) !== JSON.stringify(currentFormValues)

  /** Tras cargar init: si la URL tiene reportId y existe en la lista, seleccionar ese reporte (una sola vez). */
  useEffect(() => {
    if (isLoadingQueries || queries.length === 0 || hasAppliedReportIdFromUrl.current) return
    hasRunUrlApplyOnce.current = true
    const reportIdFromUrl = searchParams.get(REPORT_ID_PARAM)?.trim()
    if (reportIdFromUrl && queries.some((q) => q.id === reportIdFromUrl)) {
      setSelectedQueryId(reportIdFromUrl)
      hasAppliedReportIdFromUrl.current = true
    }
  }, [isLoadingQueries, queries, searchParams])

  /** Mantener la URL en sync con el reporte seleccionado y el componente (componentId tonto por ahora). Solo después de haber aplicado (o no) el reportId inicial de la URL. */
  useEffect(() => {
    if (!hasRunUrlApplyOnce.current) return
    const next = new URLSearchParams(searchParams)
    if (selectedQueryId?.trim()) {
      next.set(REPORT_ID_PARAM, selectedQueryId)
    } else {
      next.delete(REPORT_ID_PARAM)
    }
    const componentId = searchParams.get(COMPONENT_ID_PARAM)
    if (componentId?.trim()) next.set(COMPONENT_ID_PARAM, componentId)
    else next.delete(COMPONENT_ID_PARAM)
    const nextStr = next.toString()
    if (nextStr !== searchParams.toString()) setSearchParams(next, { replace: true })
  }, [selectedQueryId, searchParams, setSearchParams])

  const prevSelectedQueryIdRef = useRef(selectedQueryId)
  useEffect(() => {
    if (prevSelectedQueryIdRef.current === selectedQueryId) return
    prevSelectedQueryIdRef.current = selectedQueryId
    setReportRecords(null)
    setUserExecutedVisualization(false)
    setEditingWidgetConfig(null)
  }, [selectedQueryId, setEditingWidgetConfig])

  const handleUpdateComponent = useCallback(async () => {
    if (importFromComponentId === REPORT_COMPONENT_IMPORT_NONE || !importFromComponentId.trim()) return
    if (!selectedQueryId?.trim()) return
    if (!currentFormValues) {
      toast.error("No hay configuración para guardar")
      return
    }
    const name = (currentFormValues.name ?? "").trim()
    if (!name) {
      toast.error("El nombre informativo del componente es obligatorio")
      return
    }
    const propertiesWithColors: ComponentBuilderFormValues = {
      ...currentFormValues,
      colors:
        currentFormValues.type === "pie"
          ? {}
          : getChartColorsForSeries(currentFormValues.yAxis ?? []),
    }
    try {
      await updateComponent(importFromComponentId, {
        name,
        queryId: selectedQueryId,
        context: {},
        properties: propertiesWithColors,
      })
    } catch {
      // Toast y log ya en el hook
    }
  }, [importFromComponentId, selectedQueryId, currentFormValues, updateComponent])

  const handleDeleteComponent = useCallback(async () => {
    if (importFromComponentId === REPORT_COMPONENT_IMPORT_NONE || !importFromComponentId.trim()) return
    try {
      await deleteComponent(importFromComponentId)
    } catch {
      // Toast y log ya en el hook
    } finally {
      setConfirmDeleteComponentOpen(false)
    }
  }, [importFromComponentId, deleteComponent])

  const handleSaveComponent = useCallback(
    async (data: ComponentBuilderFormValues | SQLConfigShape) => {
      if (!selectedQueryId?.trim()) {
        toast.error("Selecciona un reporte primero")
        return
      }
      const name = (data.name ?? "").trim()
      if (!name) {
        toast.error("El nombre informativo del componente es obligatorio")
        return
      }
      const yAxis = data.yAxis ?? []
      const propertiesWithColors: ComponentBuilderFormValues = {
        ...data,
        yAxis,
        columns: data.columns ?? [],
        colors: data.type === "pie" ? {} : getChartColorsForSeries(yAxis),
      }
      setIsSavingComponent(true)
      try {
        await createComponent({
          name,
          queryId: selectedQueryId,
          context: {},
          properties: propertiesWithColors,
        })
      } catch {
        // Toast y log ya en el hook
      } finally {
        setIsSavingComponent(false)
      }
    },
    [selectedQueryId, createComponent]
  )

  /** Ejecutar: obtiene valores del form (sin validar) y arma la visualización; carga datos del reporte si hace falta. */
  const handleExecuteComponent = useCallback(async () => {
    const data = componentFormRef.current?.getValues()
    if (!data || !selectedQueryId?.trim()) return
    const widgetConfig = WidgetConfigBase.fromSQLConfig(data, selectedQueryId)
    if (widgetConfig) setEditingWidgetConfig(widgetConfig)
    setUserExecutedVisualization(true)
    setVistaPrevisualizacion("componente")
    setIsExecutingComponent(true)
    try {
      if (reportRecords === null && selectedQueryId?.trim()) {
        const filters = buildReportFilters(config?.keyWords ?? [], dynamicFilterValues)
        const records = await executeReport(selectedQueryId, filters)
        setReportRecords(records)
      }
      toast.success("Visualización actualizada")
    } catch {
      toast.error("No se pudieron cargar los datos del reporte")
    } finally {
      setIsExecutingComponent(false)
    }
  }, [
    selectedQueryId,
    reportRecords,
    config?.keyWords,
    dynamicFilterValues,
    executeReport,
    setReportRecords,
    setEditingWidgetConfig,
  ])

  /** Guardar componente: valida el form, recupera valores y envía al backend (POST /queries/components). */
  const handleSaveComponentClick = useCallback(async () => {
    const result = await componentFormRef.current?.validateAndGetValues()
    if (!result) return
    if (result.data) {
      await handleSaveComponent(result.data)
    } else if (result.errorMessage) {
      toast.error(result.errorMessage)
    }
  }, [handleSaveComponent])

  const handleFormChange = useCallback((v: SQLConfigShape) => {
    const next = {
      ...v,
      yAxis: v.yAxis ?? [],
      columns: v.columns ?? [],
    } as ComponentBuilderFormValues
    setCurrentFormValues((prev) => {
      if (prev !== null && JSON.stringify(prev) === JSON.stringify(next)) return prev
      return next
    })
  }, [])

  const handleQueryValueChange = useCallback(
    (newValue: string) => {
      if (newValue === selectedQueryId) return
      if (!selectedQueryId.trim()) {
        setSelectedQueryId(newValue)
        return
      }
      setPendingQueryId(newValue)
      setConfirmQueryChangeOpen(true)
    },
    [selectedQueryId]
  )

  const handleCopiarQuery = useCallback(async () => {
    if (!sqlQuery.trim()) {
      toast.info("No hay consulta SQL para copiar")
      return
    }
    try {
      await navigator.clipboard.writeText(sqlQuery)
      toast.success("Consulta copiada al portapapeles")
    } catch {
      toast.error("No se pudo copiar")
    }
  }, [sqlQuery])

  useEffect(() => {
    setLastSavedSql(sqlQuery)
  }, [selectedQueryId])

  const handleSqlQueryChange = useCallback(
    (newSqlQuery: string) => {
      if (!selectedQueryId || !queries.length) return
      const updated = queries.map((q) =>
        q.id === selectedQueryId ? { ...q, sqlQuery: newSqlQuery } : q
      )
      setQueries(updated)
    },
    [selectedQueryId, queries, setQueries]
  )

  const hasModifiedQuery = sqlQuery !== lastSavedSql

  const handleGuardarYAnalizar = useCallback(async () => {
    if (!selectedQueryId || !hasModifiedQuery) return
    const queryItem = queries.find((q) => q.id === selectedQueryId)
    if (!queryItem) return
    setIsSavingAndAnalyzing(true)
    try {
      await saveReportAndRefreshConfig(selectedQueryId, queryItem)
      setLastSavedSql(sqlQuery)
    } catch {
      // Error ya manejado en el hook (toast)
    } finally {
      setIsSavingAndAnalyzing(false)
    }
  }, [selectedQueryId, hasModifiedQuery, queries, sqlQuery, saveReportAndRefreshConfig])

  useQueriesConfig(selectedQueryId || undefined)

  const handleSaveQueryModal = useCallback(
    async (data: { idReporte: string; nombre: string; sqlQuery: string; baseColumn: string; sqlQueryColumn: string }) => {
      const item: QueriesItem = {
        id: data.idReporte,
        name: data.nombre,
        sqlQuery: data.sqlQuery,
        baseColumn: data.baseColumn,
        sqlQueryColumn: data.sqlQueryColumn,
        lastUpdateDate: "",
        lastUpdateTime: "",
      }
      try {
        if (queryModalEditId) {
          await updateReport(queryModalEditId, item)
        } else {
          await createReport(item)
        }
      } catch (error) {
        console.error("[Datasets] Error al guardar consulta", error)
        if (!queryModalEditId) toast.error("Error al crear la consulta")
        throw error
      }
    },
    [createReport, queryModalEditId, updateReport]
  )

  if (isLoadingQueries) {
    return <Loader title="Cargando consultas..." />
  }

  return (
    <div className="flex h-screen w-full max-w-full flex-col overflow-x-hidden overflow-y-hidden">
      {/* Tres secciones redimensionables: scroll solo dentro de cada panel, nunca en la página */}
      <div className="flex min-h-0 min-w-0 max-w-full flex-1 flex-col overflow-hidden">
        <ResizablePanelGroup
          orientation="horizontal"
          className="h-full min-w-0 max-w-full flex-1"
        >
          <ResizablePanel defaultSize={30} minSize={15} className="min-w-80">
            <div className="flex h-full min-w-80 flex-col overflow-hidden p-4">
              <div className="shrink-0">
                <QuerySelector
                  value={selectedQueryId}
                  onValueChange={handleQueryValueChange}
                  placeholder="Seleccionar query"
                  labelAction={
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="rounded-bubble h-9 w-9 shrink-0"
                          aria-label="Crear o editar consulta"
                        >
                          <EllipsisVertical className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="cursor-pointer"
                          onClick={() => {
                            setQueryModalEditId(null)
                            setOpenNewQueryModal(true)
                          }}
                        >
                          <Plus className="size-4" />
                          Crear
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer"
                          disabled={!selectedQueryId}
                          onClick={() => {
                            if (selectedQueryId) {
                              setQueryModalEditId(selectedQueryId)
                              setOpenNewQueryModal(true)
                            }
                          }}
                        >
                          <Pencil className="size-4" />
                          Editar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  }
                />
                {selectedQueryId ? (
                  <p className="mt-1 me-1 truncate text-xs text-end text-muted-foreground" title={selectedQueryId}>
                    ID: {selectedQueryId}
                  </p>
                ) : null}
              </div>
              <Separator className="my-3 shrink-0" />
              <ScrollArea className="h-full min-h-0 flex-1 pr-3">
                <div className="flex flex-col gap-0">
                  <div className="flex w-full items-center gap-1">
                    <Collapsible defaultOpen className="group flex w-full min-w-0 flex-col gap-1">
                      <div className="flex w-full items-center gap-1">
                        <CollapsibleTrigger asChild>
                          <button
                            type="button"
                            className={cn(
                              "flex min-w-0 flex-1 items-center justify-between gap-2 rounded-bubble ps-0 pe-2 py-2 text-left text-sm font-medium text-muted-foreground",
                              "hover:bg-muted/60 hover:text-foreground cursor-pointer"
                            )}
                          >
                            <span>SQL Query</span>
                            <ChevronDown className="size-4 shrink-0 transition-transform duration-200 ease-out group-data-[state=open]:rotate-180" />
                          </button>
                        </CollapsibleTrigger>
                      </div>
                      <CollapsibleContent
                        className="grid transition-[grid-template-rows] duration-200 ease-out data-[state=closed]:grid-rows-[0fr] data-[state=open]:grid-rows-[1fr]"
                      >
                        <div className="flex min-h-0 flex-col overflow-hidden gap-2">
                          {sqlQuery ? (
                            <>
                              <div className="flex shrink-0 items-center justify-between gap-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="rounded-bubble gap-2"
                                  onClick={handleCopiarQuery}
                                >
                                  <Copy className="size-3.5" />
                                  Copiar query
                                </Button>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="rounded-bubble h-9 w-9 shrink-0"
                                    >
                                      <EllipsisVertical className="h-3 w-3" />
                                      <span className="sr-only">Opciones SQL</span>
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => setOpenSqlDialog(true)} className="cursor-pointer gap-2">
                                      <FileCode2 className="size-4" />
                                      Ver Query
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                              <div className="min-h-[160px]">
                                <Textarea
                                  value={sqlQuery}
                                  onChange={(e) => handleSqlQueryChange(e.target.value)}
                                  placeholder="SELECT ..."
                                  aria-label="SQL Query"
                                  className="resize-none h-full min-h-[140px] font-mono rounded-bubble no-scrollbar"
                                />
                              </div>
                              <Button
                                type="button"
                                variant="default"
                                size="sm"
                                className="mt-2 w-full gap-2 rounded-bubble"
                                disabled={!hasModifiedQuery}
                                onClick={handleGuardarYAnalizar}
                              >
                                <Save className="size-4 shrink-0" />
                                {isSavingAndAnalyzing ? "Guardando…" : "Guardar y Analizar"}
                              </Button>
                            </>
                          ) : (
                            <p className={cn(PLACEHOLDER_TEXT, "py-2")}>
                              Selecciona una consulta para ver su SQL
                            </p>
                          )}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </div>
                  <SqlQueryDrawer
                    sql={sqlQuery}
                    open={openSqlDialog}
                    onOpenChange={setOpenSqlDialog}
                  />
                  <Separator className="my-3" />
                  <Collapsible defaultOpen className="group flex flex-col">
                    <CollapsibleTrigger asChild>
                      <button
                        type="button"
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-bubble ps-0 pe-2 py-2 text-left text-sm font-medium text-muted-foreground",
                          "hover:bg-muted/60 hover:text-foreground cursor-pointer"
                        )}
                      >
                        <span>Columnas</span>
                        <ChevronDown className="size-4 shrink-0 transition-transform duration-200 ease-out group-data-[state=open]:rotate-180" />
                      </button>
                    </CollapsibleTrigger>
                    <CollapsibleContent
                      className="grid transition-[grid-template-rows] duration-200 ease-out data-[state=closed]:grid-rows-[0fr] data-[state=open]:grid-rows-[1fr]"
                    >
                      <div className="flex min-h-0 flex-col overflow-hidden pb-2">
                        {config?.columnNames?.length ? (
                          <ul className="flex flex-col gap-1.5 pt-1">
                            {config.columnNames.map((col) => {
                              const isDate = col.settings?.isDate ?? false
                              const displayName = col.autoGenerated
                                ? col.name
                                : (col.settings?.name ?? col.name)
                              return (
                                <li
                                  key={`${col.name}-${col.order}`}
                                  className="flex items-center gap-2 rounded-bubble border border-border bg-muted/30 px-3 py-2 text-sm min-h-[2.25rem]"
                                >
                                  {isDate ? (
                                    <Calendar className="size-3.5 shrink-0 text-muted-foreground" />
                                  ) : (
                                    <CaseSensitive className="size-3.5 shrink-0 text-muted-foreground" />
                                  )}
                                  <span
                                    className="min-w-0 flex-1 font-medium text-foreground truncate"
                                    title={displayName}
                                  >
                                    {displayName}
                                  </span>
                                  <span className="shrink-0 truncate text-xs text-muted-foreground" title={col.name}>
                                    ({col.name})
                                  </span>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 shrink-0 rounded-bubble"
                                    onClick={() => {
                                      setColumnConfigTarget(col)
                                      setColumnConfigModalOpen(true)
                                    }}
                                    aria-label={`Configurar ${displayName}`}
                                  >
                                    <MoreHorizontal className="size-3.5" />
                                  </Button>
                                </li>
                              )
                            })}
                          </ul>
                        ) : (
                          <p className={cn(PLACEHOLDER_TEXT, "py-2")}>
                            Selecciona una consulta para ver sus columnas
                          </p>
                        )}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                  <Separator className="my-3" />
                  <Collapsible defaultOpen className="group flex flex-col">
                    <CollapsibleTrigger asChild>
                      <button
                        type="button"
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-bubble ps-0 pe-2 py-2 text-left text-sm font-medium text-muted-foreground",
                          "hover:bg-muted/60 hover:text-foreground cursor-pointer"
                        )}
                      >
                        <span>Palabras Clave</span>
                        <ChevronDown className="size-4 shrink-0 transition-transform duration-200 ease-out group-data-[state=open]:rotate-180" />
                      </button>
                    </CollapsibleTrigger>
                    <CollapsibleContent
                      className="grid transition-[grid-template-rows] duration-200 ease-out data-[state=closed]:grid-rows-[0fr] data-[state=open]:grid-rows-[1fr]"
                    >
                      <div className="flex min-h-0 flex-col overflow-hidden gap-2 pb-2 pt-1">
                        {config?.keyWords?.length ? (
                          <ul className="flex flex-col gap-1.5">
                            {config.keyWords.map((kw) => {
                              const FilterIcon = getFilterTypeIcon(kw.type)
                              return (
                                <li
                                  key={kw.keyWord}
                                  className="flex items-center gap-2 rounded-bubble border border-border bg-muted/30 px-3 py-2 text-sm min-h-[2.25rem]"
                                >
                                  <span title={kw.type} className="shrink-0">
                                    <FilterIcon className="size-3.5 text-muted-foreground" aria-hidden />
                                  </span>
                                  <span className="min-w-0 flex-1 font-medium text-foreground truncate" title={kw.name}>
                                    {kw.name}
                                  </span>
                                  <span className="min-w-0 truncate text-xs text-muted-foreground" title={kw.keyWord}>
                                    {kw.keyWord}
                                  </span>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 shrink-0 rounded-bubble"
                                    onClick={() => {
                                      setKeywordModalInitialData({
                                        keyWord: kw.keyWord,
                                        name: kw.name,
                                        type: kw.type,
                                        sqlDrop: kw.sqlDrop ?? "",
                                        options: kw.options ?? "",
                                        order: kw.order ?? 0,
                                      })
                                      setKeywordModalEditKeyWord(kw.keyWord)
                                      setKeywordModalOpen(true)
                                    }}
                                    aria-label={`Configurar ${kw.name}`}
                                  >
                                    <MoreHorizontal className="size-3.5" />
                                  </Button>
                                </li>
                              )
                            })}
                          </ul>
                        ) : null}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="w-full rounded-bubble gap-1.5"
                          disabled={!selectedQueryId?.trim()}
                          onClick={() => {
                            setKeywordModalEditKeyWord(null)
                            setKeywordModalInitialData(null)
                            setKeywordModalOpen(true)
                          }}
                        >
                          <Plus className="size-3.5" />
                          Nuevo Filtro
                        </Button>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </div>
              </ScrollArea>
            </div>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={35} minSize={15} className="min-w-80">
            {!selectedQueryId?.trim() ? (
              <Empty className="h-full border-0 border-border border-dashed">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <LayoutDashboard className="size-6" />
                  </EmptyMedia>
                  <EmptyTitle>Configurar componente y reporte</EmptyTitle>
                  <EmptyDescription>
                    Selecciona una consulta para configurar el componente y el reporte.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <Tabs defaultValue="componente" className="flex h-full flex-col p-4">
                <TabsList className="h-9 w-full shrink-0 bg-gray-200 rounded-bubble p-1">
                  <TabsTrigger value="componente" className="flex-1 gap-2 rounded-bubble cursor-pointer hover:text-foreground">
                    <LayoutDashboard className="size-4" />
                    Componente
                  </TabsTrigger>
                  <TabsTrigger value="reporte" className="flex-1 gap-2 rounded-bubble cursor-pointer hover:text-foreground">
                    <ChartSpline className="size-4" />
                    Reporte
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="componente" forceMount className="mt-4 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-bubble border border-border bg-muted/20 p-4 data-[state=inactive]:hidden">
                  <ScrollArea className="h-full min-h-0 flex-1 pr-3">
                    <div className="pr-4 space-y-4">
                      <div className="space-y-2">
                        <Label className="text-sm text-muted-foreground">
                          Importar configuración de componente existente
                        </Label>
                        <div className="flex items-center gap-1">
                          <Select
                            value={importFromComponentId || REPORT_COMPONENT_IMPORT_NONE}
                            onValueChange={setImportFromComponentId}
                            disabled={isLoadingComponents}
                          >
                            <SelectTrigger className="h-8 w-full max-w-xs text-sm">
                              <SelectValue
                                placeholder={
                                  isLoadingComponents
                                    ? "Cargando componentes…"
                                    : "Ninguno (crear desde cero)"
                                }
                              />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={REPORT_COMPONENT_IMPORT_NONE}>
                                Ninguno (crear desde cero)
                              </SelectItem>
                              {reportComponents.map((comp) => (
                                <SelectItem key={comp.id} value={comp.id}>
                                  {comp.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 shrink-0 rounded-bubble"
                                disabled={
                                  isLoadingComponents ||
                                  importFromComponentId === REPORT_COMPONENT_IMPORT_NONE ||
                                  !importFromComponentId?.trim()
                                }
                              >
                                <EllipsisVertical className="h-4 w-4" />
                                <span className="sr-only">Acciones del componente</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                className="cursor-pointer gap-2"
                                onClick={() => handleUpdateComponent()}
                                disabled={!currentFormValues}
                              >
                                <Pencil className="size-4" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                                onClick={() => setConfirmDeleteComponentOpen(true)}
                              >
                                <Trash2 className="size-4" />
                                Borrar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                      <ComponentConfigForm
                        ref={componentFormRef}
                        key={selectedQueryId}
                        importedValues={importedComponentProperties}
                        onFormChange={handleFormChange}
                      />
                      <div className="flex shrink-0 flex-wrap items-center gap-2 pt-4">
                        <ActionButton
                          type="button"
                          variant="secondary"
                          className="rounded-bubble gap-2"
                          loading={isExecutingComponent}
                          onClick={handleExecuteComponent}
                        >
                          <Play className="size-4 shrink-0" />
                          Ejecutar
                        </ActionButton>
                        <ActionButton
                          type="button"
                          variant="outline"
                          className="rounded-bubble gap-2"
                          loading={isSavingComponent}
                          onClick={handleSaveComponentClick}
                        >
                          <Save className="size-4 shrink-0" />
                          Guardar componente
                        </ActionButton>
                      </div>
                    </div>
                  </ScrollArea>
                </TabsContent>
                <TabsContent value="reporte" className="mt-4 flex min-h-0 flex-1 flex-col overflow-hidden rounded-bubble border border-border bg-muted/20 p-4">
                  <ScrollArea className="h-full min-h-0 flex-1 pr-3">
                    <div className="flex flex-col gap-4 pr-4">
                      {config?.keyWords?.length ? (
                        <div className="grid gap-3">
                          {config.keyWords.map((kw) => {
                            const t = (kw.type ?? "").toLowerCase()
                            const key = kw.keyWord
                            const setVal = (val: unknown) =>
                              setDynamicFilterValues((prev) => ({ ...prev, [key]: val }))
                            const val = dynamicFilterValues[key]
                            const options = getKeywordOptions(kw)
                            switch (t) {
                              case "number":
                                return <FilterNumber key={key} label={kw.name} value={(val as string | number) ?? ""} onChange={setVal} />
                              case "decimal":
                                return <FilterDecimal key={key} label={kw.name} value={(val as string | number) ?? ""} onChange={setVal} />
                              case "boolean":
                                return <FilterBoolean key={key} label={kw.name} value={Boolean(val ?? false)} onChange={setVal} />
                              case "date":
                                return <FilterDate key={key} label={kw.name} value={(val as string) ?? ""} onChange={setVal} />
                              case "multiline":
                                return <FilterMultiLine key={key} label={kw.name} value={(val as string) ?? ""} onChange={setVal} />
                              case "drop":
                                return <FilterDrop key={key} label={kw.name} value={(val as string) ?? ""} onChange={setVal} options={options} />
                              case "browse":
                                return <FilterBrowse key={key} label={kw.name} value={(val as string) ?? ""} onChange={setVal} options={options} />
                              default:
                                return <FilterText key={key} label={kw.name} value={(val as string) ?? ""} onChange={setVal} />
                            }
                          })}
                        </div>
                      ) : (
                        <Empty className="border-0 py-6">
                          <EmptyHeader>
                            <EmptyTitle>No hay filtros</EmptyTitle>
                            <EmptyDescription>
                              Crea una palabra clave en la sección izquierda para usarla como filtro aquí.
                            </EmptyDescription>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="mt-3 rounded-bubble gap-1.5"
                              onClick={() => {
                                setKeywordModalEditKeyWord(null)
                                setKeywordModalInitialData(null)
                                setKeywordModalOpen(true)
                              }}
                            >
                              <Plus className="size-3.5" />
                              Nuevo Filtro
                            </Button>
                          </EmptyHeader>
                        </Empty>
                      )}
                    </div>
                  </ScrollArea>
                  <div className="flex shrink-0 justify-end pt-4">
                    <ActionButton
                      variant="default"
                      className="rounded-bubble gap-2"
                      disabled={!selectedQueryId?.trim()}
                      loading={isExecutingReport}
                      onClick={async () => {
                        if (!selectedQueryId?.trim()) return
                        setIsExecutingReport(true)
                        try {
                          const filters = buildReportFilters(config?.keyWords ?? [], dynamicFilterValues)
                          const records = await executeReport(selectedQueryId, filters)
                          setReportRecords(records)
                        } catch {
                          // Error ya manejado en el hook (toast)
                        } finally {
                          setIsExecutingReport(false)
                        }
                      }}
                    >
                      <Play className="size-4 shrink-0" />
                      Ejecutar Reporte
                    </ActionButton>
                  </div>
                </TabsContent>
              </Tabs>
            )}
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={35} minSize={15} className="min-w-0 overflow-hidden">
            <div className="flex h-full min-w-0 flex-col overflow-hidden p-4">
              <div className="flex shrink-0 items-center justify-between gap-2 pb-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-bubble gap-2"
                  disabled={!selectedQueryId?.trim()}
                  onClick={() =>
                    setVistaPrevisualizacion((v) =>
                      v === "query" ? "componente" : "query"
                    )
                  }
                >
                  {vistaPrevisualizacion === "query" ? (
                    <>
                      <ChartSpline className="size-4 shrink-0" />
                      Ver Componente
                    </>
                  ) : (
                    <>
                      <Table2 className="size-4 shrink-0" />
                      Ver Reporte
                    </>
                  )}
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-bubble h-9 w-9 shrink-0"
                      disabled={!selectedQueryId?.trim()}
                    >
                      <EllipsisVertical className="h-4 w-4" />
                      <span className="sr-only">Acciones</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem className="cursor-pointer gap-2">
                      <Copy className="size-4" />
                      Duplicar
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer gap-2">
                      <Download className="size-4" />
                      Exportar
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer gap-2">
                      <Share2 className="size-4" />
                      Compartir
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                      onClick={() => setConfirmDeleteOpen(true)}
                    >
                      <Trash2 className="size-4" />
                      Eliminar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="min-h-0 min-w-0 flex-1 overflow-auto rounded-bubble border border-border bg-muted/20">
                {!selectedQueryId?.trim() ? (
                  <Empty className="min-h-[200px] w-full border-0 border-border border-dashed">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <ChartSpline className="size-6" />
                      </EmptyMedia>
                      <EmptyTitle>Previsualización</EmptyTitle>
                      <EmptyDescription>
                        Selecciona una consulta para ver la previsualización.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : vistaPrevisualizacion === "query" ? (
                  reportRecords === null ? (
                    <div className="flex h-full min-h-[200px] w-full items-center justify-center p-4">
                      <div className={cn("flex flex-col items-center gap-2 text-center", PLACEHOLDER_TEXT)}>
                        <Table2
                          className="size-16 shrink-0 text-muted-foreground"
                          aria-hidden
                        />
                        <p>Resultado del reporte</p>
                        <p>Ejecuta el reporte con el botón «Ejecutar Reporte» del panel central para ver aquí los datos.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full min-h-0 w-full min-w-0 max-w-full flex flex-col overflow-x-auto overflow-y-auto p-4">
                      <div className="min-w-max w-max">
                        <TableWidget
                          data={reportRecords}
                          config={{
                            columns:
                              config?.columnNames?.length
                                ? [...config.columnNames].sort((a, b) => a.order - b.order).map((c) => c.name)
                                : Object.keys(reportRecords[0] ?? {}),
                            columnLabels,
                          }}
                        />
                      </div>
                    </div>
                  )
                ) : !componentVisualizationActive ? (
                  <div className="flex h-full min-h-[200px] w-full items-center justify-center p-4">
                    <div className={cn("flex flex-col items-center gap-2 text-center", PLACEHOLDER_TEXT)}>
                      <ChartSpline className="size-16 shrink-0 text-muted-foreground" aria-hidden />
                      <p>Visualización del componente</p>
                      <p>Ejecuta la visualización con el botón «Ejecutar» del panel de componente, o abre un enlace con id de componente en la URL.</p>
                    </div>
                  </div>
                ) : (
                  <div className="relative w-full min-w-0 max-w-full flex-1 min-h-0 overflow-x-auto overflow-y-auto p-4">

                    {hasPendingComponentChanges && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span
                              className="absolute right-4 top-4 z-10 flex size-8 shrink-0 items-center justify-center rounded-md border border-amber-200 bg-amber-50 text-amber-600 shadow-sm mt-2 mr-2"
                              aria-label="Cambios pendientes"
                            >
                              <TriangleAlert className="size-5" />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent side="left" className="max-w-[220px]">
                            Hay cambios en el componente. Vuelve a ejecutar para ver la visualización actualizada.
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                    <WidgetByType
                      tipo={editingWidgetConfig?.type ?? "table"}
                      data={reportRecords ?? undefined}
                      config={widgetConfigToDisplayConfig(
                        editingWidgetConfig,
                        columnLabels,
                        getChartColorsForSeries
                      )}
                    />
                  </div>
                )}
              </div>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
      <ConfirmDialog
        open={confirmQueryChangeOpen}
        onOpenChange={(open) => {
          setConfirmQueryChangeOpen(open)
          if (!open) setPendingQueryId("")
        }}
        title="Cambiar consulta dinámica"
        description="¿Deseas cambiar a otra consulta? Los cambios no guardados en la consulta actual podrían perderse."
        cancelLabel="Cancelar"
        confirmLabel="Cambiar"
        showCloseButton={false}
        onResult={(action) => {
          if (action === "confirm") {
            setSelectedQueryId(pendingQueryId)
            setPendingQueryId("")
          } else {
            setPendingQueryId("")
          }
        }}
      />
      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title="Eliminar consulta"
        description="¿Estás seguro de que deseas eliminar esta consulta? Esta acción no se puede deshacer."
        cancelLabel="Cancelar"
        confirmLabel="Eliminar"
        confirmVariant="destructive"
        showCloseButton={false}
        onResult={(action) => {
          if (action === "confirm" && selectedQueryId?.trim()) {
            setQueries(queries.filter((q) => q.id !== selectedQueryId))
            setSelectedQueryId("")
            setConfig(null)
            toast.success("Consulta eliminada")
          }
          setConfirmDeleteOpen(false)
        }}
      />
      <ConfirmDialog
        open={confirmDeleteComponentOpen}
        onOpenChange={setConfirmDeleteComponentOpen}
        title="Eliminar componente"
        description="¿Estás seguro de que deseas eliminar este componente? Esta acción no se puede deshacer."
        cancelLabel="Cancelar"
        confirmLabel="Borrar"
        confirmVariant="destructive"
        showCloseButton={false}
        onResult={(action) => {
          if (action === "confirm") {
            handleDeleteComponent()
          } else {
            setConfirmDeleteComponentOpen(false)
          }
        }}
      />
      <ColumnConfigModal
        open={columnConfigModalOpen}
        onOpenChange={(open) => {
          setColumnConfigModalOpen(open)
          if (!open) setColumnConfigTarget(null)
        }}
        column={columnConfigTarget}
        onSave={
          selectedQueryId?.trim()
            ? async (column, values, meta) => {
              const body = {
                reportId: selectedQueryId,
                order: column.order,
                name: values.name,
                picture: values.picture,
                isDate: values.isDate,
                calcGrandTotal: values.calcGrandTotal,
                grandTotalPicture: values.grandTotalPicture,
                XAMLFile: values.XAMLFile,
                originalName: meta.originalName,
              }
              if (column.autoGenerated) {
                await createColumn(body)
              } else {
                await updateColumn(body)
              }
            }
            : undefined
        }
        onDelete={
          selectedQueryId?.trim()
            ? async (_column, nameForDelete) => {
              await deleteColumn(selectedQueryId, nameForDelete)
            }
            : undefined
        }
      />
      <FilterConfigModal
        open={filterConfigModalOpen}
        onOpenChange={(open) => {
          setFilterConfigModalOpen(open)
          if (!open) setFilterConfigTarget(null)
        }}
        keyword={filterConfigTarget}
      />
      <KeywordModal
        open={keywordModalOpen}
        onOpenChange={setKeywordModalOpen}
        initialData={keywordModalInitialData ?? undefined}
        onSave={async (data) => {
          if (!selectedQueryId?.trim()) return
          const body = {
            reportId: selectedQueryId,
            keyWord: data.keyWord,
            name: data.name,
            type: data.type,
            sqlDrop: data.sqlDrop,
            options: data.options,
            order: data.order,
            originalKeyWord: keywordModalEditKeyWord ?? data.keyWord,
          }
          if (keywordModalEditKeyWord) {
            await updateKeyword(body)
          } else {
            await createKeyword(body)
          }
          setKeywordModalEditKeyWord(null)
          setKeywordModalInitialData(null)
        }}
        onDelete={
          selectedQueryId?.trim()
            ? async (keyWord) => {
              await deleteKeyword(selectedQueryId, keyWord)
              setKeywordModalEditKeyWord(null)
              setKeywordModalInitialData(null)
            }
            : undefined
        }
      />

      <NewQueryModal
        open={openNewQueryModal}
        onOpenChange={(open) => {
          setOpenNewQueryModal(open)
          if (!open) setQueryModalEditId(null)
        }}
        initialData={
          queryModalEditId && queries.length > 0
            ? (() => {
              const q = queries.find((r) => r.id === queryModalEditId)
              return q
                ? {
                  idReporte: q.id,
                  nombre: q.name,
                  sqlQuery: q.sqlQuery,
                  baseColumn: q.baseColumn,
                  sqlQueryColumn: q.sqlQueryColumn,
                }
                : undefined
            })()
            : undefined
        }
        onSave={handleSaveQueryModal}
      />
    </div>
  )
}
