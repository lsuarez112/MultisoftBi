import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ActionButton } from "@/components/action-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SquarePen } from "lucide-react"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import { SqlEditorModal } from "@/components/dataset/SqlEditorModal"
import { Textarea } from "@/components/ui/textarea"

const INITIAL_FORM = {
  idReporte: "",
  nombre: "",
  sqlQuery: "",
  baseColumn: "",
  sqlQueryColumn: "",
}

export type NewQueryFormData = typeof INITIAL_FORM

export interface NewQueryModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Datos iniciales para modo edición. Si no se pasa, el modal abre en modo creación (campos en blanco). */
  initialData?: NewQueryFormData
  /** Al guardar se llama con los datos del formulario. Si retorna Promise, el modal espera y solo se cierra al terminar. */
  onSave?: (data: NewQueryFormData) => void | Promise<void>
}

/** Modal para crear o editar una query. Formulario con ID Reporte, nombre y editores SQL. */
export function NewQueryModal({ open, onOpenChange, initialData, onSave }: NewQueryModalProps) {
  const [idReporte, setIdReporte] = useState(INITIAL_FORM.idReporte)
  const [nombre, setNombre] = useState(INITIAL_FORM.nombre)
  const [sqlQuery, setSqlQuery] = useState(INITIAL_FORM.sqlQuery)
  const [baseColumn, setBaseColumn] = useState(INITIAL_FORM.baseColumn)
  const [sqlQueryColumn, setSqlQueryColumn] = useState(INITIAL_FORM.sqlQueryColumn)
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false)
  const [sqlEditorOpen, setSqlEditorOpen] = useState(false)
  const [sqlEditorField, setSqlEditorField] = useState<"sqlQuery" | "baseColumn" | "sqlQueryColumn">("sqlQuery")
  const [isSaving, setIsSaving] = useState(false)

  const isEditMode = Boolean(initialData)

  useEffect(() => {
    if (open) {
      const data = initialData ?? INITIAL_FORM
      setIdReporte(data.idReporte)
      setNombre(data.nombre)
      setSqlQuery(data.sqlQuery)
      setBaseColumn(data.baseColumn)
      setSqlQueryColumn(data.sqlQueryColumn)
    }
  }, [open, initialData])

  const baseline = initialData ?? INITIAL_FORM
  const hasChanges =
    idReporte !== baseline.idReporte ||
    nombre !== baseline.nombre ||
    sqlQuery !== baseline.sqlQuery ||
    baseColumn !== baseline.baseColumn ||
    sqlQueryColumn !== baseline.sqlQueryColumn

  const handleOpenChange = (next: boolean) => {
    if (next) {
      onOpenChange(true)
      return
    }
    if (hasChanges) {
      setConfirmDiscardOpen(true)
      return
    }
    onOpenChange(false)
  }

  const handleConfirmDiscard = (action: "confirm" | "cancel") => {
    setConfirmDiscardOpen(false)
    if (action === "confirm") {
      const data = initialData ?? INITIAL_FORM
      setIdReporte(data.idReporte)
      setNombre(data.nombre)
      setSqlQuery(data.sqlQuery)
      setBaseColumn(data.baseColumn)
      setSqlQueryColumn(data.sqlQueryColumn)
      onOpenChange(false)
    }
  }

  const handleSave = async () => {
    const data = {
      idReporte,
      nombre,
      sqlQuery,
      baseColumn,
      sqlQueryColumn,
    }
    setIsSaving(true)
    try {
      if (onSave) {
        await Promise.resolve(onSave(data))
      }
      onOpenChange(false)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="rounded-bubble max-w-2xl flex max-h-[90vh] flex-col" showCloseButton={false}>
          <DialogHeader className="shrink-0">
            <DialogTitle>{isEditMode ? "Editar consulta dinámica" : "Nueva consulta dinámica"}</DialogTitle>
            <DialogDescription>
              {isEditMode
                ? "Modifica los datos de la consulta dinámica."
                : "Completa los datos de la nueva consulta dinámica."}
            </DialogDescription>
          </DialogHeader>
          <div className="-mx-4 max-h-[50vh] overflow-y-auto px-4">
            <div className="flex flex-col gap-4 py-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="new-query-id">ID Reporte</Label>
                <Input
                  id="new-query-id"
                  value={idReporte}
                  onChange={(e) => setIdReporte(e.target.value)}
                  placeholder="Ej: reporte-001"
                  className="rounded-bubble"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="new-query-nombre">Nombre</Label>
                <Input
                  id="new-query-nombre"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Nombre de la consulta"
                  className="rounded-bubble"
                />
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="new-query-sql">SQL Query</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSqlEditorField("sqlQuery")
                      setSqlEditorOpen(true)
                    }}
                    className="rounded-bubble shrink-0"
                  >
                    <SquarePen className="h-4 w-4" aria-hidden />
                    <span>Editor SQL</span>
                  </Button>
                </div>
                <div className="h-[220px]">
                  <Textarea
                    value={sqlQuery}
                    onChange={(e) => setSqlQuery(e.target.value)}
                    placeholder="SELECT ..."
                    aria-label="Editor SQL Query"
                    className="h-full min-h-[60px] resize-y font-mono"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="new-query-base">Base columna</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSqlEditorField("baseColumn")
                      setSqlEditorOpen(true)
                    }}
                    className="rounded-bubble shrink-0"
                  >
                    <SquarePen className="h-4 w-4" aria-hidden />
                    <span>Editor SQL</span>
                  </Button>
                </div>
                <div className="h-[160px]">
                  <Textarea
                    value={baseColumn}
                    onChange={(e) => setBaseColumn(e.target.value)}
                    placeholder="Base columna..."
                    aria-label="Editor Base columna"
                    className="h-full min-h-[60px] resize-y font-mono"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="new-query-column">Query Columna</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSqlEditorField("sqlQueryColumn")
                      setSqlEditorOpen(true)
                    }}
                    className="rounded-bubble shrink-0"
                  >
                    <SquarePen className="h-4 w-4" aria-hidden />
                    <span>Editor SQL</span>
                  </Button>
                </div>
                <div className="h-[160px]">
                  <Textarea
                    value={sqlQueryColumn}
                    onChange={(e) => setSqlQueryColumn(e.target.value)}
                    placeholder="Query columna..."
                    aria-label="Editor Query Columna"
                    className="h-full min-h-[60px] resize-y font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="mt-4 sm:mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              className="rounded-bubble"
            >
              Cancelar
            </Button>
            <ActionButton
              type="button"
              onClick={handleSave}
              loading={isSaving}
              className="rounded-bubble"
            >
              Guardar
            </ActionButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <SqlEditorModal
        open={sqlEditorOpen}
        onOpenChange={setSqlEditorOpen}
        value={
          sqlEditorField === "sqlQuery"
            ? sqlQuery
            : sqlEditorField === "baseColumn"
              ? baseColumn
              : sqlQueryColumn
        }
        onChange={
          sqlEditorField === "sqlQuery"
            ? setSqlQuery
            : sqlEditorField === "baseColumn"
              ? setBaseColumn
              : setSqlQueryColumn
        }
      />
      <ConfirmDialog
        open={confirmDiscardOpen}
        onOpenChange={setConfirmDiscardOpen}
        title="Descartar cambios"
        description="¿Cerrar sin guardar? Los datos no guardados se perderán."
        cancelLabel="Seguir editando"
        confirmLabel="Descartar"
        confirmVariant="destructive"
        onResult={handleConfirmDiscard}
      />
    </>
  )
}
