"use client"

import * as React from "react"
import { format, parseISO } from "date-fns"
import { es as dateFnsEs } from "date-fns/locale"
import { ChevronDownIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { es as dayPickerEs } from "react-day-picker/locale"
import type { FilterValueProps } from "./types"

const DATE_QUERY_FORMAT = "yyyy-MM-dd"

export type FilterDateProps = FilterValueProps<string> & {
  placeholder?: string
}

/** Filtro tipo fecha (keyword type: date). Mismo patrón que DatePickerDemo de shadcn. */
export function FilterDate({
  label,
  value,
  onChange,
  placeholder = "Elegir fecha",
  disabled,
  className,
}: FilterDateProps) {
  const [open, setOpen] = React.useState(false)
  const date = value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? parseISO(value) : undefined

  const handleSelect = (d: Date | undefined) => {
    onChange(d ? format(d, DATE_QUERY_FORMAT) : "")
    setOpen(false)
  }

  return (
    <div className={className}>
      {label ? <Label className="text-sm text-muted-foreground">{label}</Label> : null}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            disabled={disabled}
            data-empty={!date}
            className="data-[empty=true]:text-muted-foreground mt-1 w-full justify-between text-left font-normal rounded-bubble"
          >
            {date ? format(date, "PPP", { locale: dateFnsEs }) : <span>{placeholder}</span>}
            <ChevronDownIcon />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleSelect}
            defaultMonth={date}
            locale={dayPickerEs}
            className="rounded-bubble w-50 h-68"
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
