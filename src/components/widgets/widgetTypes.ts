/**
 * Tipos compartidos para los widgets que se alimentan con los datos del reporte (query).
 * Los tres widgets reciben los mismos datos (array de registros) y una config según el tipo.
 */

/** Un registro devuelto por la query (clave → string o number). */
export type WidgetDataRecord = Record<string, string | number>

/** Datos que reciben todos los widgets al ejecutar la query. */
export type WidgetData = WidgetDataRecord[]

/** Mapeo nombre técnico de columna (SQL) → nombre para mostrar (configurado en columnas). */
export type ColumnLabelsMap = Record<string, string>

/** Config común a gráficos (línea, área, barras, pie): eje X, ejes Y, colores y nombres para mostrar. */
export interface ChartWidgetConfig {
  title?: string
  description?: string
  xAxis?: string
  yAxis?: string[]
  colors?: Record<string, string>
  /** Nombres configurados para mostrar en ejes/leyendas (col.name → settings.name). */
  columnLabels?: ColumnLabelsMap
}

/** Config exclusiva de la tabla: columnas a mostrar y nombres para headers. */
export interface TableWidgetConfig {
  title?: string
  description?: string
  columns?: string[]
  /** Nombres configurados para headers (col.name → settings.name). */
  columnLabels?: ColumnLabelsMap
}
