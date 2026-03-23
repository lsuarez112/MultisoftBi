import * as React from "react"
import {
  Calendar,
  CheckSquare,
  ListFilter,
  MoreHorizontal,
  Type,
} from "lucide-react"

import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

function FilterDropdown({
  title,
  icon: Icon,
  children,
}: {
  title: string
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
  children: React.ReactNode
}) {
  const { isMobile } = useSidebar()

  return (
    <DropdownMenu>
      <SidebarMenuItem>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
            <Icon className="h-4 w-4" />
            <span>{title}</span>
            <MoreHorizontal className="ml-auto h-4 w-4" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side={isMobile ? "bottom" : "right"}
          align={isMobile ? "end" : "start"}
          className="min-w-56 rounded-bubble p-2"
        >
          {children}
        </DropdownMenuContent>
      </SidebarMenuItem>
    </DropdownMenu>
  )
}

function FilterAffectsHint() {
  return (
    <div className="mt-2 px-1 text-xs text-muted-foreground">
      Afecta a Compras, Instancias
    </div>
  )
}

export function NavGlobalFilters() {
  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>Filtros Globales</SidebarGroupLabel>
      <SidebarMenu>
        <FilterDropdown title="Fecha" icon={Calendar}>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="global-filter-date" type="date" className="h-8 pl-8 text-sm" />
          </div>
          <FilterAffectsHint />
        </FilterDropdown>

        <FilterDropdown title="Texto" icon={Type}>
          <Input
            id="global-filter-text"
            type="text"
            className="h-8 text-sm"
            placeholder="Buscar..."
          />
          <FilterAffectsHint />
        </FilterDropdown>

        <FilterDropdown title="Checkbox" icon={CheckSquare}>
          <div className="flex items-center gap-2 px-1">
            <Checkbox id="global-filter-checkbox" />
            <label
              htmlFor="global-filter-checkbox"
              className="cursor-pointer text-sm text-foreground"
            >
              Opción de filtro
            </label>
          </div>
          <FilterAffectsHint />
        </FilterDropdown>

        <FilterDropdown title="Browse" icon={MoreHorizontal}>
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            <MoreHorizontal className="text-muted-foreground" />
            <span>Browse</span>
          </DropdownMenuItem>
          <div className="px-2 pb-1 pt-2 text-xs text-muted-foreground">Próximamente.</div>
          <FilterAffectsHint />
        </FilterDropdown>

        <FilterDropdown title="Seleccionar" icon={ListFilter}>
          <Select>
            <SelectTrigger className="h-8 text-sm">
              <SelectValue placeholder="Seleccionar opción" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="option1">Opción 1</SelectItem>
              <SelectItem value="option2">Opción 2</SelectItem>
              <SelectItem value="option3">Opción 3</SelectItem>
            </SelectContent>
          </Select>
          <FilterAffectsHint />
        </FilterDropdown>
      </SidebarMenu>
    </SidebarGroup>
  )
}
