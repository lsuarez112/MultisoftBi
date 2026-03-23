import * as React from "react"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item"
import type { QueriesItem } from "@/lib/api/queries"
import { useQueriesList } from "@/hooks/useQueriesList"
import { useQueriesStore } from "@/store/useQueriesStore"
import { useShallow } from "zustand/react/shallow"

const EMPTY_QUERY_ITEM: QueriesItem = {
  id: "",
  name: "Seleccionar uno",
  sqlQuery: "",
  baseColumn: "",
  sqlQueryColumn: "",
  lastUpdateDate: "",
  lastUpdateTime: "",
}

export interface QuerySelectorProps {
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
  label?: string
  labelAction?: React.ReactNode
  className?: string
  triggerClassName?: string
}

export function QuerySelector({
  value,
  onValueChange,
  placeholder = "Seleccionar",
  label = "Consultas Dinámicas",
  labelAction,
  className,
  triggerClassName,
}: QuerySelectorProps) {
  useQueriesList()
  const queries = useQueriesStore(useShallow((s) => s.queries))

  const hasNoReports = queries.length === 0

  const items = React.useMemo<QueriesItem[]>(
    () => (hasNoReports ? [] : [EMPTY_QUERY_ITEM, ...queries]),
    [hasNoReports, queries]
  )
  const selected = React.useMemo(
    () => (hasNoReports ? null : items.find((q) => q.id === value) ?? null),
    [hasNoReports, items, value]
  )

  const inputPlaceholder = hasNoReports ? "Crea uno" : placeholder

  return (
    <div className={`flex flex-col gap-2 ${className ?? ""}`.trim()}>
      {(label || labelAction) && (
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <label className="text-sm font-medium text-muted-foreground">
              {label}
            </label>
          ) : (
            <span />
          )}
          {labelAction ?? null}
        </div>
      )}
      <Combobox
        items={items}
        itemToStringLabel={(item) => item.name}
        itemToStringValue={(item) => item.id}
        isItemEqualToValue={(a, b) => (a?.id ?? "") === (b?.id ?? "")}
        value={selected}
        onValueChange={(q) => {
          const id = q?.id ?? ""
          setTimeout(() => onValueChange(id), 0)
        }}
        autoHighlight
      >
        <ComboboxInput
          placeholder={inputPlaceholder}
          disabled={hasNoReports}
          className={triggerClassName ?? "h-9 w-full rounded-bubble"}
        />
        <ComboboxContent className="bg-white rounded-bubble">
          <ComboboxEmpty>No hay reportes disponibles.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item.id || "__none__"} value={item} className="rounded-bubble cursor-pointer">
                <Item size="sm" className="p-0">
                  <ItemContent className="gap-0">
                    <ItemTitle className="whitespace-nowrap">
                      {item.name}
                    </ItemTitle>
                    <ItemDescription className="ms-1 truncate text-xs">
                      {item.id || "—"}
                    </ItemDescription>
                  </ItemContent>
                </Item>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}
