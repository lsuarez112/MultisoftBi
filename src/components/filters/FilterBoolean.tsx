"use client"

import { useId } from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import type { FilterValueProps } from "./types"

export type FilterBooleanProps = FilterValueProps<boolean>

/** Filtro tipo sí/no (keyword type: boolean). */
export function FilterBoolean({
  label,
  value,
  onChange,
  disabled,
  className,
}: FilterBooleanProps) {
  const id = useId()
  return (
    <div className={className ? `flex items-center gap-2 ${className}` : "flex items-center gap-2"}>
      <Checkbox
        id={id}
        checked={!!value}
        onCheckedChange={(v) => onChange(v === true)}
        disabled={disabled}
      />
      {label ? (
        <Label htmlFor={id} className="cursor-pointer text-sm text-foreground">
          {label}
        </Label>
      ) : null}
    </div>
  )
}
