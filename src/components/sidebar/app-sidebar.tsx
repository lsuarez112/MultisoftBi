"use client"

import * as React from "react"
import { useMemo } from "react"
import { Link } from "react-router-dom"
import { Plus, Settings2, Star, LayoutDashboard } from "lucide-react"

import { NavDashboards } from "@/components/sidebar/nav-main"
import { NavGlobalFilters } from "@/components/sidebar/nav-global-filters"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenuButton,
  SidebarRail,
} from "@/components/ui/sidebar"
import { useFavoritos, useOtros } from "@/store/useMyDashboardsStore"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const favoritos = useFavoritos()
  const otros = useOtros()

  const navMain = useMemo(
    () => {
      const newItem = {
        title: "Nuevo dashboard",
        url: "/dashboard",
        icon: Plus,
        iconOnly: true,
      } as const
      return [
        {
          title: "Favoritos",
          url: "#",
          icon: Star,
          isActive: true,
          items: [
            ...favoritos.map((d) => ({
              title: d.name,
              url: `/dashboard/${d.id}`,
            })),
            newItem,
          ],
        },
        {
          title: "Otros",
          url: "#",
          icon: LayoutDashboard,
          items: [
            ...otros.map((d) => ({
              title: d.name,
              url: `/dashboard/${d.id}`,
            })),
            newItem,
          ],
        },
        {
          title: "Configuración",
          url: "#",
          icon: Settings2,
items: [
            {
              title: "Datasets",
              url: "/datasets",
            },
          ],
        },
      ]
    },
    [favoritos, otros]
  )

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenuButton asChild size="lg">
          <Link
            to="/"
            className="flex w-full items-center gap-2 transition-all duration-200 ease-linear group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0"
          >
            <img
              src="/favicon.ico"
              alt="Multisoft Bi"
              className="h-6 w-6 shrink-0 transition-transform duration-200 ease-linear"
            />
            <span className="max-w-[12rem] overflow-hidden whitespace-nowrap font-semibold opacity-100 transition-[max-width,opacity] duration-200 ease-linear group-data-[collapsible=icon]:max-w-0 group-data-[collapsible=icon]:opacity-0">
              Multisoft Bi
            </span>
          </Link>
        </SidebarMenuButton>
      </SidebarHeader>
      <SidebarContent>
        <NavDashboards items={navMain} />
        {false && <NavGlobalFilters />}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
