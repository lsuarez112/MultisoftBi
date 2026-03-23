"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import type { FilterOption } from "./types"
import type { FilterValueProps } from "./types"

export type FilterDropProps = FilterValueProps<string> & {
  /** Lista de opciones (desde data del keyword o inyectada). */
  options?: FilterOption[]
}

/** Filtro tipo select/drop (keyword type: drop). Recibe options desde data. */
export function FilterDrop({
  label,
  value,
  onChange,
  placeholder = "Seleccionar opción",
  disabled,
  className,
  options = [],
}: FilterDropProps) {
  return (
    <div className={className}>
      {label ? <Label className="text-sm text-muted-foreground">{label}</Label> : null}
      <Select
        value={value ?? ""}
        onValueChange={onChange}
        disabled={disabled}
      >
        <SelectTrigger className="h-8 mt-1 text-sm">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
