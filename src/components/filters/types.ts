/** Opción para select/browse: value interno y label a mostrar. */
export type FilterOption = { value: string; label: string }

/** Data que puede traer el backend para un filtro (ej. listado para drop/browse). */
export type FilterData = {
  /** Opciones para drop/browse. Si no se pasa, se usa options. */
  options?: FilterOption[]
  /** Formato alternativo: primera fila = labels, resto = records; se puede mapear a options en el padre. */
  labels?: string[]
  records?: string[][]
}

export type FilterBaseProps = {
  /** Etiqueta (ej. nombre del keyword). */
  label?: string
  /** Placeholder. */
  placeholder?: string
  disabled?: boolean
  className?: string
}

export type FilterValueProps<T> = FilterBaseProps & {
  value: T
  onChange: (value: T) => void
}
