"use client"

import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type { FilterValueProps } from "./types"

export type FilterMultiLineProps = FilterValueProps<string> & {
  /** Filas mínimas del textarea. */
  rows?: number
}

/** Filtro tipo texto multilínea (keyword type: multiLine). */
export function FilterMultiLine({
  label,
  value,
  onChange,
  placeholder = "Escriba aquí...",
  disabled,
  className,
  rows = 3,
}: FilterMultiLineProps) {
  return (
    <div className={className}>
      {label ? <Label className="text-sm text-muted-foreground">{label}</Label> : null}
      <Textarea
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
        className={cn("mt-1 min-h-[60px] text-sm rounded-[var(--radius-bubble)]")}
      />
    </div>
  )
}
