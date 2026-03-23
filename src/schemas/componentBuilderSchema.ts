/**
 * Esquema del formulario del component builder (tipos TypeScript, sin Zod).
 * La validación al guardar se hace en ComponentConfigForm (validateForSave).
 */

export type ComponentBuilderChartType = "line" | "area" | "bar" | "table" | "pie" | "kpi"

export interface ComponentBuilderFormValues {
  /** Nombre informativo del componente (nodo 'name' en el JSON); requerido solo al guardar. */
  name?: string
  type: ComponentBuilderChartType
  /** Título del widget a graficar. */
  title?: string
  description?: string
  xAxis?: string
  yAxis?: string[]
  columns?: string[]
  colors?: Record<string, string>
}
