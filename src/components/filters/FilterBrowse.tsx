"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { FilterOption } from "./types"
import type { FilterValueProps } from "./types"

export type FilterBrowseProps = FilterValueProps<string> & {
  /** Lista de opciones para elegir en la modal (desde data del keyword o inyectada). */
  options?: FilterOption[]
}

/** Filtro tipo browse: abre modal y setea un valor entre las opciones. (keyword type: browse). */
export function FilterBrowse({
  label,
  value,
  onChange,
  placeholder = "Seleccionar...",
  disabled,
  className,
  options = [],
}: FilterBrowseProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")

  const filtered =
    search.trim() === ""
      ? options
      : options.filter(
          (o) =>
            o.label.toLowerCase().includes(search.toLowerCase()) ||
            o.value.toLowerCase().includes(search.toLowerCase())
        )

  const selectedLabel = value ? options.find((o) => o.value === value)?.label ?? value : ""

  return (
    <div className={className}>
      {label ? <Label className="text-sm text-muted-foreground">{label}</Label> : null}
      <Button
        type="button"
        variant="outline"
        className="h-8 w-full justify-start text-left font-normal text-sm mt-1 rounded-bubble"
        onClick={() => setOpen(true)}
        disabled={disabled}
      >
        <Search className="mr-2 h-4 w-4 text-muted-foreground" />
        <span className={value ? "" : "text-muted-foreground"}>
          {value ? selectedLabel : placeholder}
        </span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md rounded-bubble" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>{label ? `Seleccionar: ${label}` : "Seleccionar"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Input
              type="text"
              placeholder="Buscar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 text-sm"
            />
            <ScrollArea className="h-[240px] rounded-bubble border border-input p-1">
              <div className="space-y-0.5">
                {filtered.length === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    Sin opciones
                  </p>
                ) : (
                  filtered.map((opt) => (
                    <button
                      type="button"
                      key={opt.value}
                      className="w-full rounded-bubble-sm px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                      onClick={() => {
                        onChange(opt.value)
                        setOpen(false)
                        setSearch("")
                      }}
                    >
                      {opt.label}
                    </button>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
