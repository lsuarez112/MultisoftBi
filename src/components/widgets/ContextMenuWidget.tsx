import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { Copy, Pencil, RefreshCw, Settings, Trash2 } from "lucide-react"

export interface ContextMenuWidgetProps {
  id: string
  title: string
  children: React.ReactNode
  onEdit?: () => void
  onRefresh?: () => void
}

// TODO: reimplementar duplicar/eliminar con el modelo actual de gridItems + gridNodeProps
export function ContextMenuWidget({
  id: _id,
  title,
  children,
  onEdit,
  onRefresh,
}: ContextMenuWidgetProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div className="h-full w-full outline-none *:h-full *:w-full">
          {children}
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuGroup>
          <ContextMenuLabel className="text-muted-foreground font-normal">
            {title}
          </ContextMenuLabel>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          {onEdit && (
            <ContextMenuItem onClick={onEdit}>
              <Settings className="mr-2 h-4 w-4" />
              Configurar
              <ContextMenuShortcut>⌘E</ContextMenuShortcut>
            </ContextMenuItem>
          )}
          <ContextMenuItem disabled>
            <Copy className="mr-2 h-4 w-4" />
            Duplicar
            <ContextMenuShortcut>⌘D</ContextMenuShortcut>
          </ContextMenuItem>
          {onRefresh && (
            <ContextMenuItem onClick={onRefresh}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Actualizar datos
              <ContextMenuShortcut>⌘R</ContextMenuShortcut>
            </ContextMenuItem>
          )}
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <Pencil className="mr-2 h-4 w-4" />
              Más opciones
            </ContextMenuSubTrigger>
            <ContextMenuSubContent className="w-48">
              <ContextMenuGroup>
                <ContextMenuItem disabled>
                  Cambiar tamaño
                </ContextMenuItem>
                <ContextMenuItem disabled>
                  Mover a posición
                </ContextMenuItem>
              </ContextMenuGroup>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuItem
            disabled
            className="text-destructive focus:bg-destructive/10 focus:text-destructive"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Eliminar widget
          </ContextMenuItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}
