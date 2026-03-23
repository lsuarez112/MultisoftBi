"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { QueriesConfigKeyword } from "@/lib/api/queries"

export interface FilterConfigModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  keyword: QueriesConfigKeyword | null
}

/** Modal de configuración de palabra clave / filtro. Por ahora vacío; se completará con formulario de edición y borrado. */
export function FilterConfigModal({
  open,
  onOpenChange,
  keyword,
}: FilterConfigModalProps) {
  const displayTitle = keyword
    ? `Configuración: ${keyword.name}`
    : "Configuración de filtro"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-bubble max-w-lg" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{displayTitle}</DialogTitle>
        </DialogHeader>
        <div className="py-4 text-sm text-muted-foreground">
          Contenido de configuración (próximamente).
        </div>
      </DialogContent>
    </Dialog>
  )
}
