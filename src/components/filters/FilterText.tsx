"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { FilterValueProps } from "./types"

export type FilterTextProps = FilterValueProps<string>

/** Filtro tipo texto (keyword type: text). */
export function FilterText({
  label,
  value,
  onChange,
  placeholder = label + "...",
  disabled,
  className,
}: FilterTextProps) {
  return (
    <div className={className}>
      {label ? <Label className="text-sm text-muted-foreground">{label}</Label> : null}
      <Input
        type="text"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="h-8 mt-1 text-sm"
      />
    </div>
  )
}
