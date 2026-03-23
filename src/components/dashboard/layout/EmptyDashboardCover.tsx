import { Plus, HeadphonesIcon } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const DEFAULT_SUPPORT_HREF = 'https://www.multisoft.com.ar'
const DEFAULT_SUPPORT_LABEL = 'Comunicarse con IT'

export interface EmptyDashboardCoverProps {
  /** Al hacer clic en "Agregar primer widget" se ejecuta (p. ej. abrir modo edición). */
  onStartEdit?: () => void
  /** URL que se abre en una nueva pestaña para soporte/IT. */
  supportHref?: string
  /** Texto del botón secundario. */
  supportLabel?: string
  className?: string
}

export function EmptyDashboardCover({
  onStartEdit,
  supportHref = DEFAULT_SUPPORT_HREF,
  supportLabel = DEFAULT_SUPPORT_LABEL,
  className,
}: EmptyDashboardCoverProps) {
  return (
    <div
      className={cn(
        'flex min-h-[400px] w-full flex-col items-center justify-center gap-8 p-6',
        className
      )}
    >
      {/* Ilustración: dashboard esquemático con formas y botón de agregar */}
      <Card className="w-full max-w-[320px] rounded-bubble border-border bg-card p-5 shadow-md">
        <div className="flex flex-col gap-3">
          {/* Fila superior: barra + cuadrados */}
          <div className="flex gap-3">
            <div className="flex flex-1 flex-col justify-center rounded-md border border-dashed border-muted-foreground/30 bg-muted/30 px-3 py-4">
              <div className="h-2 w-2/3 rounded-full bg-muted-foreground/40" />
            </div>
            <div className="flex flex-col gap-2">
              <div className="h-10 w-14 rounded-md border border-dashed border-muted-foreground/30 bg-muted/20" />
              <div className="h-10 w-14 rounded-md border border-dashed border-muted-foreground/30 bg-muted/20" />
            </div>
          </div>
          {/* Fila inferior: barra con ícono + */}
          <div className="flex items-center justify-center rounded-md border border-dashed border-muted-foreground/30 bg-muted/20 py-5">
            <Plus className="size-8 text-muted-foreground" strokeWidth={1.5} />
          </div>
        </div>
      </Card>

      {/* Título y descripción */}
      <div className="flex max-w-md flex-col items-center gap-2 text-center">
        <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Tu dashboard está vacío
        </h2>
        <p className="text-sm text-muted-foreground">
          Comienza agregando widgets o conecta una fuente de datos para visualizar tus métricas.
        </p>
      </div>

      {/* Acciones */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button
          onClick={onStartEdit}
          className="rounded-bubble shadow-sm cursor-pointer"
          size="lg"
        >
          <Plus className="size-4" />
          Agregar primer widget
        </Button>
        <Button
          variant="outline"
          className="rounded-bubble bg-background shadow-sm"
          size="lg"
          asChild
        >
          <a
            href={supportHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2"
          >
            <HeadphonesIcon className="size-4" />
            {supportLabel}
          </a>
        </Button>
      </div>
    </div>
  )
}
