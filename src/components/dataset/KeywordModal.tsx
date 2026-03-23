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
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ActionButton } from "@/components/action-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Save, SquarePen, Trash2 } from "lucide-react"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import { SqlEditorModal } from "@/components/dataset/SqlEditorModal"
import { Textarea } from "@/components/ui/textarea"

/** Valores del tipo de filtro (valor interno) y etiqueta para el select. */
const FILTER_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: "text", label: "Texto" },
  { value: "number", label: "Número" },
  { value: "boolean", label: "Booleano" },
  { value: "decimal", label: "Decimal" },
  { value: "date", label: "Fecha" },
  { value: "multiLine", label: "Texto Multilínea" },
  { value: "drop", label: "Drop" },
  { value: "browse", label: "Browse" },
]

const INITIAL_FORM = {
  keyWord: "",
  name: "",
  type: "text",
  sqlDrop: "",
  options: "",
  order: 0,
}

export type KeywordFormData = typeof INITIAL_FORM

export interface KeywordModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Datos iniciales para modo edición. Si no se pasa, el modal abre en modo creación. */
  initialData?: KeywordFormData
  /** Al guardar se llama con los datos del formulario. Si retorna Promise, el modal espera y solo se cierra al terminar. */
  onSave?: (data: KeywordFormData) => void | Promise<void>
  /** En modo edición: al eliminar se llama con la palabra clave guardada en la DB (la que tenía al abrir). */
  onDelete?: (keyWord: string) => void | Promise<void>
}

/** Modal para crear o editar una palabra clave (filtro). */
export function KeywordModal({ open, onOpenChange, initialData, onSave, onDelete }: KeywordModalProps) {
  const [keyWord, setKeyWord] = useState(INITIAL_FORM.keyWord)
  const [name, setName] = useState(INITIAL_FORM.name)
  const [type, setType] = useState(INITIAL_FORM.type)
  const [sqlDrop, setSqlDrop] = useState(INITIAL_FORM.sqlDrop)
  const [options, setOptions] = useState(INITIAL_FORM.options)
  const [order, setOrder] = useState(INITIAL_FORM.order)
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false)
  const [sqlEditorOpen, setSqlEditorOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  /** Palabra clave que tenía al abrir (para DELETE en backend). */
  const initialKeyWordRef = useRef("")

  const isEditMode = Boolean(initialData)

  useEffect(() => {
    if (open) {
      const data = initialData ?? INITIAL_FORM
      setKeyWord(data.keyWord)
      setName(data.name)
      setType(data.type)
      setSqlDrop(data.sqlDrop)
      setOptions(data.options)
      setOrder(data.order)
      initialKeyWordRef.current = data.keyWord
    }
  }, [open, initialData])

  const baseline = initialData ?? INITIAL_FORM
  const hasChanges =
    keyWord !== baseline.keyWord ||
    name !== baseline.name ||
    type !== baseline.type ||
    sqlDrop !== baseline.sqlDrop ||
    options !== baseline.options ||
    order !== baseline.order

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
      setKeyWord(data.keyWord)
      setName(data.name)
      setType(data.type)
      setSqlDrop(data.sqlDrop)
      setOptions(data.options)
      setOrder(data.order)
      onOpenChange(false)
    }
  }

  const handleSave = async () => {
    const data: KeywordFormData = {
      keyWord,
      name,
      type,
      sqlDrop,
      options,
      order,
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

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await onDelete?.(initialKeyWordRef.current)
      onOpenChange(false)
    } finally {
      setIsDeleting(false)
    }
  }

  const orderStr = order === 0 && String(order) !== "0" ? "" : String(order)

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          className="flex max-h-[90vh] max-w-2xl flex-col rounded-bubble"
          showCloseButton={false}
        >
          <DialogHeader className="shrink-0">
            <DialogTitle>
              {isEditMode ? "Editar palabra clave" : "Nueva palabra clave"}
            </DialogTitle>
            <DialogDescription>
              {isEditMode
                ? "Modifica los datos del filtro."
                : "Completa los datos de la nueva palabra clave (filtro)."}
            </DialogDescription>
          </DialogHeader>
          <div className="no-scrollbar -mx-4 max-h-[50vh] overflow-y-auto px-4">
            <div className="flex flex-col gap-4 py-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="keyword-palabra">Palabra Clave</Label>
                <Input
                  id="keyword-palabra"
                  value={keyWord}
                  onChange={(e) => setKeyWord(e.target.value)}
                  placeholder="Ej: !#filtro_fecha#!"
                  className="rounded-bubble"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="keyword-nombre">Nombre</Label>
                <Input
                  id="keyword-nombre"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nombre del filtro"
                  className="rounded-bubble"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="keyword-tipo">Tipo de filtro</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger id="keyword-tipo" className="rounded-bubble">
                    <SelectValue placeholder="Seleccionar tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Tipo de filtro</SelectLabel>
                      {FILTER_TYPE_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="keyword-sqldrop">SQL Drop</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSqlEditorOpen(true)}
                    className="shrink-0 rounded-bubble"
                  >
                    <SquarePen className="h-4 w-4" aria-hidden />
                    <span>Editor SQL</span>
                  </Button>
                </div>
                <div className="h-[160px]">
                  <Textarea
                    value={sqlDrop}
                    onChange={(e) => setSqlDrop(e.target.value)}
                    placeholder="SQL para el drop..."
                    aria-label="SQL Drop"
                    className="h-full min-h-[60px] resize-y font-mono rounded-bubble"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="keyword-opciones">Opciones</Label>
                <Textarea
                  id="keyword-opciones"
                  value={options}
                  onChange={(e) => setOptions(e.target.value)}
                  placeholder="Opciones (formato según tipo de filtro)"
                  aria-label="Opciones"
                  className="min-h-[60px] resize-y rounded-bubble"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="keyword-orden">Orden</Label>
                <Input
                  id="keyword-orden"
                  type="number"
                  value={orderStr}
                  onChange={(e) => {
                    const v = e.target.value
                    const n = parseInt(v, 10)
                    setOrder(v === "" ? 0 : Number.isNaN(n) ? order : n)
                  }}
                  placeholder="0"
                  className="rounded-bubble"
                />
              </div>
            </div>
          </div>
          <DialogFooter className="mt-4 gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              className="rounded-bubble"
            >
              Cancelar
            </Button>
            {onDelete && isEditMode && (
              <ActionButton
                type="button"
                variant="destructive"
                loading={isDeleting}
                onClick={handleDelete}
                className="rounded-bubble"
              >
                <Trash2 className="size-4 shrink-0" />
                Eliminar
              </ActionButton>
            )}
            <ActionButton
              type="button"
              onClick={handleSave}
              loading={isSaving}
              className="rounded-bubble"
            >
              <Save className="size-4 shrink-0" />
              Guardar
            </ActionButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <SqlEditorModal
        open={sqlEditorOpen}
        onOpenChange={setSqlEditorOpen}
        value={sqlDrop}
        onChange={setSqlDrop}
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
