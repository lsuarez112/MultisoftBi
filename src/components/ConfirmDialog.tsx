import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type ConfirmDialogVariant = "default" | "destructive"

export interface ConfirmDialogProps {
  /** Controla si el diálogo está abierto */
  open: boolean
  /** Se llama cuando cambia el estado de apertura (ej. al cerrar con X o clic fuera) */
  onOpenChange: (open: boolean) => void
  /** Título del diálogo */
  title: string
  /** Contenido / descripción del mensaje */
  description: string
  /** Etiqueta del botón de cancelar */
  cancelLabel?: string
  /** Etiqueta del botón de confirmar */
  confirmLabel?: string
  /** Variante visual del botón de confirmar (default | destructive) */
  confirmVariant?: ConfirmDialogVariant
  /** Se llama con "confirm" o "cancel" según el botón clickeado (o cierre sin botón) */
  onResult: (action: "confirm" | "cancel") => void
  /** Mostrar u ocultar el botón de cerrar (X) en el header del modal. Por defecto true */
  showCloseButton?: boolean
  /** Clases opcionales para el contenido */
  className?: string
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  cancelLabel = "Cancelar",
  confirmLabel = "Confirmar",
  confirmVariant = "default",
  onResult,
  showCloseButton = true,
  className,
}: ConfirmDialogProps) {
  const handleOpenChange = (next: boolean) => {
    if (!next) {
      onResult("cancel")
    }
    onOpenChange(next)
  }

  const handleConfirm = () => {
    onResult("confirm")
    onOpenChange(false)
  }

  const handleCancel = () => {
    onResult("cancel")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={showCloseButton}
        className={cn("rounded-bubble", className)}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleCancel}
            className="rounded-bubble"
          >
            {cancelLabel}
          </Button>
          <Button
            variant={confirmVariant}
            onClick={handleConfirm}
            className="rounded-bubble"
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
