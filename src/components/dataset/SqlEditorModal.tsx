import { useEffect, useRef, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ActionButton } from "@/components/action-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Textarea } from "@/components/ui/textarea"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import { useQueriesStore } from "@/store/useQueriesStore"
import type { QueryTable } from "@/lib/api/queries"
import { Copy, EllipsisVertical, Save, Square, SquareCheck, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { PLACEHOLDER_TEXT } from "@/lib/ui-classes"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const sqlEditorContainerClass = cn(
  "flex-1 min-h-0"
)

const MAX_LABEL_LENGTH = 10
function clipLabel(name: string): string {
  return name.length > MAX_LABEL_LENGTH ? name.slice(0, MAX_LABEL_LENGTH) + "..." : name
}

/** Genera SELECT col1 AS 'col1', col2 AS 'col2', ... FROM 'tabla' */
function buildSelectFromTable(table: QueryTable): string {
  const fields = table.fields ?? []
  const columns =
    fields.length > 0
      ? fields.map((f) => `${f.name} AS '${f.name}'`).join(", ")
      : "*"
  return `SELECT ${columns} FROM '${table.name}'`
}

export interface SqlEditorModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  value: string
  onChange: (value: string) => void
  /** Si se proporciona, se llama al guardar y el botón espera la respuesta (p. ej. API). Si retorna Promise, se muestra loading. */
  onSave?: (value: string) => void | Promise<void>
}

/**
 * Modal del editor SQL para la query. Panel izquierdo con tablas (del store) y
 * campos de la tabla seleccionada; a la derecha el área de edición SQL.
 */
export function SqlEditorModal({
  open,
  onOpenChange,
  value,
  onChange,
  onSave,
}: SqlEditorModalProps) {
  const tables = useQueriesStore((s) => s.tables)
  const [selectedTable, setSelectedTable] = useState<QueryTable | null>(null)
  const [tableSearch, setTableSearch] = useState("")
  const [fieldSearch, setFieldSearch] = useState("")
  const [draftSql, setDraftSql] = useState(value)
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  useEffect(() => {
    if (open) setDraftSql(value)
  }, [open, value])

  const filteredTables = tableSearch.trim()
    ? tables.filter((t) =>
      t.name.toLowerCase().includes(tableSearch.trim().toLowerCase())
    )
    : tables
  const selectedFields = selectedTable?.fields ?? []
  const filteredFields = fieldSearch.trim()
    ? selectedFields.filter((f) =>
      f.name.toLowerCase().includes(fieldSearch.trim().toLowerCase())
    )
    : selectedFields

  const insertIntoTextarea = (text: string) => {
    const el = textareaRef.current
    if (!el) {
      setDraftSql((prev) => prev + text)
      return
    }
    const start = el.selectionStart ?? draftSql.length
    const end = el.selectionEnd ?? start
    const next = draftSql.slice(0, start) + text + draftSql.slice(end)
    setDraftSql(next)
    requestAnimationFrame(() => {
      try {
        el.focus()
        const cursor = start + text.length
        el.setSelectionRange(cursor, cursor)
      } catch {
        // noop
      }
    })
  }

  const hasUnsavedChanges = draftSql !== value

  const requestClose = () => {
    if (hasUnsavedChanges) {
      setConfirmDiscardOpen(true)
      return
    }
    onOpenChange(false)
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      if (onSave) {
        await Promise.resolve(onSave(draftSql))
      } else {
        onChange(draftSql)
      }
      onOpenChange(false)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (next) onOpenChange(true)
          else requestClose()
        }}
      >
        <DialogContent className="rounded-bubble max-h-[90vh] max-w-4xl flex flex-col" showCloseButton>
          <DialogHeader>
            <DialogTitle>Editor SQL</DialogTitle>
            <DialogDescription>
              Edita la consulta SQL. Usa el panel izquierdo para ver tablas y campos.
            </DialogDescription>
          </DialogHeader>
          <div className="-mx-4 flex min-h-0 flex-1 flex-col gap-4 overflow-hidden px-4 sm:flex-row">
            {/* Columna fija: tablas y columnas, cada una ocupa la mitad del alto */}
            <div className="flex w-60 shrink-0 flex-col gap-3 border-r border-border pr-3 min-h-0">
              <div className="flex min-h-0 flex-1 flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground shrink-0">
                  Tablas
                </span>
                <Input
                  type="search"
                  placeholder="Buscar tablas..."
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  className="h-8 shrink-0 rounded-bubble text-sm"
                  aria-label="Buscar tablas"
                />
                <ScrollArea className="mt-1 min-h-0">
                  <div className="flex flex-col gap-1 mt-1">
                    {filteredTables.length === 0 ? (
                      <p className={cn(PLACEHOLDER_TEXT, "p-2")}>
                        {tables.length === 0
                          ? "No hay tablas cargadas"
                          : "Sin resultados"}
                      </p>
                    ) : (
                      <ToggleGroup
                        type="single"
                        orientation="vertical"
                        size="sm"
                        variant="outline"
                        spacing={2}
                        value={selectedTable?.name ?? ""}
                        onValueChange={(value: string) => {
                          if (!value) return
                          const next = tables.find((t) => t.name === value) ?? null
                          setSelectedTable(next)
                        }}       
                        className="pr-4"                 
                      >
                        {filteredTables.map((table) => {
                          const isSelected = selectedTable?.name === table.name
                          const selectSql = buildSelectFromTable(table)
                          return (
                            <div
                              key={table.name}
                              className="flex w-full items-center gap-1"
                            >
                              <ToggleGroupItem
                                value={table.name}
                                aria-label={`Seleccionar tabla ${table.name}`}
                                title={table.name}
                                className="min-w-0 flex-1 justify-start gap-2 rounded-bubble px-2 py-0 text-left text-foreground cursor-pointer"
                              >
                                {isSelected ? (
                                  <SquareCheck className="size-4 shrink-0" aria-hidden />
                                ) : (
                                  <Square className="size-4 shrink-0" aria-hidden />
                                )}
                                <span className="min-w-0 flex-1 truncate text-sm font-normal">
                                  {clipLabel(table.name)}
                                </span>
                              </ToggleGroupItem>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7 shrink-0 rounded-bubble"
                                    aria-label={`Menú tabla ${table.name}`}
                                  >
                                    <EllipsisVertical className="size-4" aria-hidden />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem
                                    className="cursor-pointer"
                                    onSelect={() => insertIntoTextarea(selectSql)}
                                  >
                                    Insertar Select … From tabla
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="cursor-pointer"
                                    onSelect={() => {
                                      void navigator.clipboard.writeText(selectSql)
                                      toast.success("Select copiado al portapapeles")
                                    }}
                                  >
                                    <Copy className="size-4 shrink-0" aria-hidden />
                                    Copiar Select
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          )
                        })}
                      </ToggleGroup>
                    )}
                  </div>
                </ScrollArea>
              </div>
              <Separator />
              <div className="flex min-h-0 flex-1 flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground shrink-0">
                  Columnas
                </span>
                <Input
                  type="search"
                  placeholder="Buscar campos..."
                  value={fieldSearch}
                  onChange={(e) => setFieldSearch(e.target.value)}
                  className="h-8 shrink-0 rounded-bubble text-sm"
                  aria-label="Buscar campos"
                />
                <ScrollArea className="min-h-0 flex-1">
                  <div className="flex flex-col gap-1 mt-1">
                    {filteredFields.length === 0 ? (
                      <p className={cn(PLACEHOLDER_TEXT, "p-2")}>
                        {!selectedTable
                          ? "Selecciona una tabla"
                          : selectedFields.length === 0
                            ? "Sin campos"
                            : "Sin resultados"}
                      </p>
                    ) : (
                      filteredFields.map((field) => (
                        <Badge
                          key={`${field.name}-${field.pos}`}
                          title={field.name}
                          variant="outline"
                          role="button"
                          tabIndex={0}
                          className="min-w-0 max-w-full truncate rounded-bubble font-normal cursor-pointer hover:bg-muted/60"
                          onClick={() => insertIntoTextarea(field.name)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault()
                              insertIntoTextarea(field.name)
                            }
                          }}
                        >
                          {clipLabel(field.name)}
                        </Badge>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>
            </div>
            {/* Área de edición SQL */}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              <div className={cn(sqlEditorContainerClass, "min-h-0")}>
                <Textarea
                  ref={textareaRef}
                  value={draftSql}
                  onChange={(e) => setDraftSql(e.target.value)}
                  placeholder="SELECT ..."
                  aria-label="Editor SQL"
                  className="h-full min-h-[140px] resize-y font-mono"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDraftSql("")}
              className="rounded-bubble gap-2"
              aria-label="Limpiar query"
            >
              <Trash2 className="size-4 shrink-0" aria-hidden />
              Limpiar
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={requestClose}
              className="rounded-bubble"
            >
              Cancelar
            </Button>
            <ActionButton
              type="button"
              onClick={handleSave}
              loading={isSaving}
              className="rounded-bubble gap-2"
            >
              <Save className="size-4 shrink-0" aria-hidden />
              Guardar
            </ActionButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={confirmDiscardOpen}
        onOpenChange={setConfirmDiscardOpen}
        title="Descartar cambios"
        description="¿Cerrar sin guardar? Los cambios en el SQL se perderán."
        cancelLabel="Seguir editando"
        confirmLabel="Descartar"
        confirmVariant="destructive"
        showCloseButton={false}
        onResult={(action) => {
          setConfirmDiscardOpen(false)
          if (action === "confirm") {
            setDraftSql(value)
            onOpenChange(false)
          }
        }}
      />
    </>
  )
}
