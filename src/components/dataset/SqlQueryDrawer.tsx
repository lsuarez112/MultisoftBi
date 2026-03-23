"use client"

import { useCallback, useState } from "react"
import { Check, Copy, FileCode2 } from "lucide-react"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { SqlCodeBlock } from "@/components/dataset/SqlCodeBlock"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

export interface SqlQueryDrawerProps {
  /** Contenido SQL a mostrar. Si está vacío se muestra un mensaje informativo. */
  sql?: string
  /** Trigger personalizado. Si no se pasa, se usa un botón por defecto. */
  trigger?: React.ReactNode
  /** Clases adicionales para el trigger por defecto. */
  triggerClassName?: string
  /** Control externo: abierto/cerrado. */
  open?: boolean
  /** Callback cuando cambia el estado abierto/cerrado. */
  onOpenChange?: (open: boolean) => void
}

const defaultTrigger = (
  <Button variant="outline" size="sm" className="gap-2 rounded-bubble">
    <FileCode2 className="size-4" />
    Ver SQL
  </Button>
)

const COPY_RESET_MS = 3000

export function SqlQueryDrawer({
  sql = "",
  trigger,
  triggerClassName,
  open,
  onOpenChange,
}: SqlQueryDrawerProps) {
  const hasSql = sql.trim().length > 0
  const isControlled = open !== undefined && onOpenChange !== undefined
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    if (!sql.trim()) {
      toast.info("No hay consulta SQL para copiar")
      return
    }
    try {
      await navigator.clipboard.writeText(sql)
      setCopied(true)
      toast.success("Consulta copiada al portapapeles")
      window.setTimeout(() => setCopied(false), COPY_RESET_MS)
    } catch {
      toast.error("No se pudo copiar")
    }
  }, [sql])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {!isControlled && (
        <DialogTrigger asChild>
          {trigger ?? (
            <div className={cn(triggerClassName)}>{defaultTrigger}</div>
          )}
        </DialogTrigger>
      )}
      <DialogContent showCloseButton={false} className="max-w-xl rounded-bubble">
        <DialogHeader>
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1.5">
              <DialogTitle>Consulta SQL</DialogTitle>
              <DialogDescription>
                {hasSql
                  ? "Consulta asociada al reporte seleccionado."
                  : "Aún no hay consulta SQL cargada para este reporte."}
              </DialogDescription>
            </div>
            {hasSql && (
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 rounded-bubble"
                onClick={handleCopy}
                aria-label={copied ? "Copiado" : "Copiar consulta"}
              >
                {copied ? (
                  <Check className="size-4 text-green-600 dark:text-green-400" />
                ) : (
                  <Copy className="size-4" />
                )}
              </Button>
            )}
          </div>
        </DialogHeader>
        <p className="mt-2 text-xs text-muted-foreground">
          Al usar <code className="rounded bg-muted px-1 font-mono">!#UsuarioMts#!</code> en la consulta, se reemplaza por el nombre del usuario.
        </p>
        <ScrollArea className="mt-4 max-h-[60vh]">
          <div
            className={cn(
              "rounded-bubble border border-border bg-muted/50 p-4",
              "shadow-[inset_0_2px_6px_rgba(0,0,0,0.08)] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.2)]"
            )}
          >
            {hasSql ? (
              <SqlCodeBlock code={sql} className="text-sm leading-relaxed" />
            ) : (
              <p className="font-mono text-sm text-muted-foreground">
                Selecciona un reporte y configura la consulta en el panel de SQL Query para verla aquí.
              </p>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
