# Prompt: Dashboard Card Component (BI System)

## Contexto del Proyecto
Estamos desarrollando el Index de una plataforma de Business Intelligence (BI). Necesito un componente de React llamado `DashboardCard.tsx` que sirva como punto de entrada para los tableros dinámicos. El backend es un servidor Clarion que envía datos JSON estructurados (esto ya lo sabemos)

## Requisitos de UI (Shadcn + Tailwind)
El componente debe ser una `Card` con el siguiente diseño:
1. **Header**: 
   - Título del dashboard a la izquierda (fuente semibold).
   - A la derecha, un grupo de acciones: un botón de Favorito que es un badge con icono (Icono `Star` de Lucide) y un `DropdownMenu` para acciones adicionales (Icono `MoreVertical`), 
2. **Subtítulo**: Fecha de última modificación (ej: "Modificado ayer") en color `muted-foreground` y tamaño pequeño.
3. **Badge de Estado**: Incluir un `Badge` que indique el estado (`status`) del dashboard (ej: "Published", "Draft", definir colores y opciones para enriquecer listado de dashboards).
4. **Cuerpo (Metadatos)**: Dos indicadores visuales con iconos pequeños:
   - Cantidad de Widgets: Icono `LayoutDashboard`.
   - Cantidad de Consultas SQL: Icono `Database`.
5. **Estética**: La card debe ser clickeable, con un efecto `hover` suave y bordes redondeados (estilo bubble que tenemos).

## Lógica y Comportamiento
- **Navegación**: Al hacer clic en la Card, redirigir a `/dashboard/[id]`.
- **Stop Propagation**: Asegúrate de que los clics en el botón de estrella y el Dropdown no disparen la navegación de la card (`e.stopPropagation()`).
- **Dropdown de Acciones**: Debe incluir las opciones: "Edit", "Export", "Duplicate" y "Delete" (esta última con variante `destructive`) (textos en español).
- **Integración Zustand**: El estado de favorito debe sincronizarse con `useAuthStore` o un store de favoritos dedicado.

## Referencias de Componentes (Shadcn)
Usa estas implementaciones como referencia para mantener la consistencia:

```tsx
// Badge con Icono
import { Badge } from "@/components/ui/badge"
import { BadgeCheck, BookmarkIcon } from "lucide-react"

export function BadgeWithIconLeft() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge variant="secondary">
        <BadgeCheck data-icon="inline-start" />
        Verified
      </Badge>
      <Badge variant="outline">
        Bookmark
        <BookmarkIcon data-icon="inline-end" />
      </Badge>
    </div>
  )
}

// Badge con accion
import { Badge } from "@/components/ui/badge"
import { ArrowUpRightIcon } from "lucide-react"

export function BadgeAsLink() {
  return (
    <Badge asChild>
      <a href="#link">
        Open Link <ArrowUpRightIcon data-icon="inline-end" />
      </a>
    </Badge>
  )
}
