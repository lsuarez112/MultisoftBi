"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { FilterValueProps } from "./types"

export type FilterDecimalProps = FilterValueProps<string | number>

/** Filtro tipo decimal (keyword type: decimal). */
export function FilterDecimal({
  label,
  value,
  onChange,
  placeholder = "0.00",
  disabled,
  className,
}: FilterDecimalProps) {
  const str = value === undefined || value === null ? "" : String(value)
  return (
    <div className={className}>
      {label ? <Label className="text-sm text-muted-foreground">{label}</Label> : null}
      <Input
        type="number"
        step="any"
        value={str}
        onChange={(e) => {
          const v = e.target.value
          const n = Number(v)
          onChange(v === "" ? "" : Number.isNaN(n) ? v : n)
        }}
        placeholder={placeholder}
        disabled={disabled}
        className="h-8 mt-1 text-sm"
      />
    </div>
  )
}
