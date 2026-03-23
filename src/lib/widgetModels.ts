/**
 * Modelo de clases para la configuración de widgets (BI).
 * Serialización/deserialización del campo CONFIGURACION (JSON) del backend.
 */

/** Tipos de widget soportados. */
export type WidgetType = "line" | "area" | "bar" | "table" | "pie" | "kpi"

/** Estado de visualización del widget. */
export type WidgetState = "render" | "empty" | "error" | "editing" | "loading"

/** Forma plana que espera el API (properties en POST/PUT /queries/components). */
export interface SQLConfigShape {
  name?: string
  type: WidgetType
  title?: string
  description?: string
  xAxis?: string
  yAxis?: string[]
  columns?: string[]
  colors?: Record<string, string>
}

// --- Propiedades por tipo ---

export interface TableProperties {
  title?: string
  description?: string
  columns: string[]
}

export interface ChartProperties {
  title?: string
  description?: string
  xAxis: string
  yAxis: string[]
  colors: Record<string, string>
}

export interface PieProperties {
  title?: string
  description?: string
  category: string
  value: string
  isDonut?: boolean
}

export interface KpiProperties {
  title?: string
  description?: string
  prefix?: string
  suffix?: string
  decimals?: number
}

// --- Clase base ---

export abstract class WidgetConfigBase {
  abstract readonly type: WidgetType
  id: string
  name: string
  queryId: string

  constructor(init: { id?: string; name?: string; queryId?: string }) {
    this.id = init.id ?? ""
    this.name = init.name ?? ""
    this.queryId = init.queryId ?? ""
  }

  /** Serializa a la forma JSON que guarda el backend (CONFIGURACION / properties). */
  abstract toSQLConfig(): SQLConfigShape

  /** Devuelve el estado de visualización según datos y propiedades. */
  abstract getWidgetState(options: { hasData: boolean; isLoading?: boolean }): WidgetState

  /** Clona esta config fusionando propiedades (forma plana: title, xAxis, yAxis, columns, etc.). */
  abstract cloneWithProperties(partial: Record<string, unknown>): WidgetConfig

  /** Crea una instancia desde el JSON del backend. */
  static fromSQLConfig(json: SQLConfigShape | null | undefined, queryId: string): WidgetConfig | null {
    if (!json?.type) return null
    const type = json.type as WidgetType
    const id = (json as unknown as { id?: string }).id ?? ""
    const name = (json as unknown as { name?: string }).name ?? ""

    switch (type) {
      case "table":
        return TableConfig.fromSQLConfig(json, queryId, id, name)
      case "line":
      case "area":
      case "bar":
        return ChartConfig.fromSQLConfig(json, type, queryId, id, name)
      case "pie":
        return PieConfig.fromSQLConfig(json, queryId, id, name)
      case "kpi":
        return KpiConfig.fromSQLConfig(json, queryId, id, name)
      default:
        return null
    }
  }
}

export type WidgetConfig = TableConfig | ChartConfig | PieConfig | KpiConfig

// --- Table ---

export class TableConfig extends WidgetConfigBase {
  readonly type = "table" as const
  properties: TableProperties

  constructor(init: { id?: string; name?: string; queryId?: string; properties?: Partial<TableProperties> }) {
    super(init)
    this.properties = {
      title: init.properties?.title ?? "",
      description: init.properties?.description ?? "",
      columns: init.properties?.columns ?? [],
    }
  }

  toSQLConfig(): SQLConfigShape {
    return {
      name: this.name,
      type: "table",
      title: this.properties.title,
      description: this.properties.description,
      columns: this.properties.columns,
    }
  }

  getWidgetState(options: { hasData: boolean; isLoading?: boolean }): WidgetState {
    if (options.isLoading) return "loading"
    if (!this.queryId?.trim()) return "empty"
    if (!this.properties.columns?.length) return "empty"
    return options.hasData ? "render" : "empty"
  }

  cloneWithProperties(partial: Record<string, unknown>): TableConfig {
    return new TableConfig({
      id: this.id,
      name: typeof partial.name === "string" ? partial.name : this.name,
      queryId: typeof partial.queryId === "string" ? partial.queryId : this.queryId,
      properties: {
        title: typeof partial.title === "string" ? partial.title : this.properties.title,
        description: typeof partial.description === "string" ? partial.description : this.properties.description,
        columns: Array.isArray(partial.columns) ? partial.columns as string[] : this.properties.columns,
      },
    })
  }

  static fromSQLConfig(json: SQLConfigShape, queryId: string, id?: string, name?: string): TableConfig {
    return new TableConfig({
      id: id ?? "",
      name: name ?? json.name ?? "",
      queryId,
      properties: {
        title: json.title,
        description: json.description,
        columns: json.columns ?? [],
      },
    })
  }
}

// --- Chart (Line / Bar / Area) ---

export class ChartConfig extends WidgetConfigBase {
  readonly type: "line" | "area" | "bar"
  properties: ChartProperties

  constructor(init: {
    id?: string
    name?: string
    queryId?: string
    type: "line" | "area" | "bar"
    properties?: Partial<ChartProperties>
  }) {
    super(init)
    this.type = init.type
    this.properties = {
      title: init.properties?.title ?? "",
      description: init.properties?.description ?? "",
      xAxis: init.properties?.xAxis ?? "",
      yAxis: init.properties?.yAxis ?? [],
      colors: init.properties?.colors ?? {},
    }
  }

  toSQLConfig(): SQLConfigShape {
    return {
      name: this.name,
      type: this.type,
      title: this.properties.title,
      description: this.properties.description,
      xAxis: this.properties.xAxis,
      yAxis: this.properties.yAxis,
      colors: this.properties.colors,
    }
  }

  getWidgetState(options: { hasData: boolean; isLoading?: boolean }): WidgetState {
    if (options.isLoading) return "loading"
    if (!this.queryId?.trim()) return "empty"
    if (!this.properties.xAxis?.trim()) return "empty"
    if (!this.properties.yAxis?.length) return "empty"
    return options.hasData ? "render" : "empty"
  }

  cloneWithProperties(partial: Record<string, unknown>): ChartConfig {
    return new ChartConfig({
      id: this.id,
      name: typeof partial.name === "string" ? partial.name : this.name,
      queryId: typeof partial.queryId === "string" ? partial.queryId : this.queryId,
      type: this.type,
      properties: {
        title: typeof partial.title === "string" ? partial.title : this.properties.title,
        description: typeof partial.description === "string" ? partial.description : this.properties.description,
        xAxis: typeof partial.xAxis === "string" ? partial.xAxis : this.properties.xAxis,
        yAxis: Array.isArray(partial.yAxis) ? (partial.yAxis as string[]) : this.properties.yAxis,
        colors: partial.colors && typeof partial.colors === "object" && !Array.isArray(partial.colors)
          ? (partial.colors as Record<string, string>)
          : this.properties.colors,
      },
    })
  }

  static fromSQLConfig(
    json: SQLConfigShape,
    type: "line" | "area" | "bar",
    queryId: string,
    id?: string,
    name?: string
  ): ChartConfig {
    return new ChartConfig({
      id: id ?? "",
      name: name ?? json.name ?? "",
      queryId,
      type,
      properties: {
        title: json.title,
        description: json.description,
        xAxis: json.xAxis ?? "",
        yAxis: json.yAxis ?? [],
        colors: json.colors ?? {},
      },
    })
  }
}

// --- Pie ---

export class PieConfig extends WidgetConfigBase {
  readonly type = "pie" as const
  properties: PieProperties

  constructor(init: { id?: string; name?: string; queryId?: string; properties?: Partial<PieProperties> }) {
    super(init)
    this.properties = {
      title: init.properties?.title ?? "",
      description: init.properties?.description ?? "",
      category: init.properties?.category ?? "",
      value: init.properties?.value ?? "",
      isDonut: init.properties?.isDonut ?? false,
    }
  }

  toSQLConfig(): SQLConfigShape {
    return {
      name: this.name,
      type: "pie",
      title: this.properties.title,
      description: this.properties.description,
      xAxis: this.properties.category,
      yAxis: this.properties.value ? [this.properties.value] : [],
      colors: {},
    }
  }

  getWidgetState(options: { hasData: boolean; isLoading?: boolean }): WidgetState {
    if (options.isLoading) return "loading"
    if (!this.queryId?.trim()) return "empty"
    if (!this.properties.category?.trim()) return "empty"
    if (!this.properties.value?.trim()) return "empty"
    return options.hasData ? "render" : "empty"
  }

  cloneWithProperties(partial: Record<string, unknown>): PieConfig {
    const yAxis = Array.isArray(partial.yAxis) ? (partial.yAxis as string[]) : [this.properties.value]
    const category = typeof partial.xAxis === "string" ? partial.xAxis : this.properties.category
    return new PieConfig({
      id: this.id,
      name: typeof partial.name === "string" ? partial.name : this.name,
      queryId: typeof partial.queryId === "string" ? partial.queryId : this.queryId,
      properties: {
        title: typeof partial.title === "string" ? partial.title : this.properties.title,
        description: typeof partial.description === "string" ? partial.description : this.properties.description,
        category,
        value: yAxis[0] ?? this.properties.value,
        isDonut: typeof partial.isDonut === "boolean" ? partial.isDonut : this.properties.isDonut,
      },
    })
  }

  static fromSQLConfig(json: SQLConfigShape, queryId: string, id?: string, name?: string): PieConfig {
    const yAxis = json.yAxis ?? []
    return new PieConfig({
      id: id ?? "",
      name: name ?? json.name ?? "",
      queryId,
      properties: {
        title: json.title,
        description: json.description,
        category: json.xAxis ?? "",
        value: yAxis[0] ?? "",
        isDonut: false,
      },
    })
  }
}

// --- KPI ---

export class KpiConfig extends WidgetConfigBase {
  readonly type = "kpi" as const
  properties: KpiProperties

  constructor(init: { id?: string; name?: string; queryId?: string; properties?: Partial<KpiProperties> }) {
    super(init)
    this.properties = {
      title: init.properties?.title ?? "",
      description: init.properties?.description ?? "",
      prefix: init.properties?.prefix ?? "",
      suffix: init.properties?.suffix ?? "",
      decimals: init.properties?.decimals ?? 0,
    }
  }

  toSQLConfig(): SQLConfigShape {
    return {
      name: this.name,
      type: "kpi",
      title: this.properties.title,
      description: this.properties.description,
      xAxis: "",
      yAxis: [],
      columns: [],
    }
  }

  getWidgetState(options: { hasData: boolean; isLoading?: boolean }): WidgetState {
    if (options.isLoading) return "loading"
    if (!this.queryId?.trim()) return "empty"
    return options.hasData ? "render" : "empty"
  }

  cloneWithProperties(partial: Record<string, unknown>): KpiConfig {
    return new KpiConfig({
      id: this.id,
      name: typeof partial.name === "string" ? partial.name : this.name,
      queryId: typeof partial.queryId === "string" ? partial.queryId : this.queryId,
      properties: {
        title: typeof partial.title === "string" ? partial.title : this.properties.title,
        description: typeof partial.description === "string" ? partial.description : this.properties.description,
        prefix: typeof partial.prefix === "string" ? partial.prefix : this.properties.prefix,
        suffix: typeof partial.suffix === "string" ? partial.suffix : this.properties.suffix,
        decimals: typeof partial.decimals === "number" ? partial.decimals : this.properties.decimals,
      },
    })
  }

  static fromSQLConfig(json: SQLConfigShape, queryId: string, id?: string, name?: string): KpiConfig {
    return new KpiConfig({
      id: id ?? "",
      name: name ?? json.name ?? "",
      queryId,
      properties: {
        title: json.title,
        description: json.description,
        prefix: "",
        suffix: "",
        decimals: 0,
      },
    })
  }
}

/** Crea un WidgetConfig por defecto para un tipo y queryId. */
export function createDefaultWidgetConfig(
  type: WidgetType,
  queryId: string,
  id = "",
  name = ""
): WidgetConfig {
  switch (type) {
    case "table":
      return new TableConfig({ id, name, queryId, properties: { columns: [] } })
    case "line":
    case "area":
    case "bar":
      return new ChartConfig({ id, name, queryId, type, properties: { xAxis: "", yAxis: [], colors: {} } })
    case "pie":
      return new PieConfig({ id, name, queryId, properties: { category: "", value: "" } })
    case "kpi":
      return new KpiConfig({ id, name, queryId })
    default:
      return new TableConfig({ id, name, queryId, properties: { columns: [] } })
  }
}

/** Convierte WidgetConfig al shape que consumen los widgets (title, xAxis, yAxis, columns, colors, columnLabels). */
export function widgetConfigToDisplayConfig(
  config: WidgetConfig | null,
  columnLabels?: Record<string, string> | null,
  getChartColorsForSeries?: (keys: string[]) => Record<string, string>
): {
  title?: string
  description?: string
  xAxis?: string
  yAxis?: string[]
  columns?: string[]
  colors?: Record<string, string>
  columnLabels?: Record<string, string>
} | undefined {
  if (!config) return undefined
  const sql = config.toSQLConfig()
  const isPie = sql.type === "pie"
  const seriesKeys = sql.yAxis ?? []
  const colors =
    isPie ? {} : getChartColorsForSeries ? getChartColorsForSeries(seriesKeys) : (sql.colors ?? {})
  return {
    title: sql.title,
    description: sql.description,
    xAxis: sql.xAxis,
    yAxis: sql.yAxis,
    columns: sql.columns,
    colors,
    columnLabels: columnLabels ?? undefined,
  }
}
