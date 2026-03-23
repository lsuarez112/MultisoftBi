import { type ReactNode } from "react"
import { GripVertical, Settings, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useGridStore, type DashboardWidget } from "@/store/useGridStore"

interface WidgetContainerProps {
    widget: DashboardWidget
    children: ReactNode
}

export function WidgetContainer({ widget, children }: WidgetContainerProps) {
    const { isEditMode, removeWidget } = useGridStore()

    return (
        <div className="group relative flex h-full w-full flex-col overflow-hidden transition-all">
            {/* Overlay/Cover: solo para widgets de datos; no para contenedores de diseño (row/column) */}
            {/* {isEditMode && !isStructural && (
                <div className="absolute inset-0 z-10 bg-background/20 transition-all" />
            )} */}

            {/* Antigravity: Edit Mode: iconos superpuestos al widget.
                Aumentamos el z-index a 50 para asegurar que siempre floten por encima de gráficos y handles
                y cambiamos la posición para no ocupar todo el top previniendo clicks fantasmas */}
            {isEditMode && (
                <div className="absolute right-1 top-1 z-50 flex items-center gap-1 p-1 opacity-0 transition-opacity group-hover:opacity-100 bg-background/80 backdrop-blur-sm rounded-md border shadow-sm">
                    <div
                        className="drag-handle flex cursor-grab items-center text-muted-foreground active:cursor-grabbing"
                        title="Mover widget"
                    >
                        <GripVertical className="size-4 group-hover:text-primary" />
                    </div>

                    <div className="flex items-center gap-0.5">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 cursor-pointer"
                            aria-label="Configurar widget"
                            onClick={() => { }}
                        >
                            <Settings className="size-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 cursor-pointer text-destructive hover:text-destructive"
                            aria-label="Eliminar widget"
                            onClick={() => removeWidget(widget.id)}
                        >
                            <Trash2 className="size-4" />
                        </Button>
                    </div>
                </div>
            )}

            {/* Antigravity: Internal Content
                Quitamos 'pointer-events-none' que bloqueaba que los handles de resize anidados (Ej. en Rows)
                fueran recibidos por el ratón. Dejamos el contenedor limpio. */}
            <div className="flex-1 min-h-0 overflow-hidden relative">
                {children}
            </div>
        </div>
    )
}
