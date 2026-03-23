"use client"

import { Link } from "react-router-dom"
import { ChevronRight, type LucideIcon } from "lucide-react"

export type NavSubItem = {
  title: string
  url: string
  icon?: LucideIcon
  iconOnly?: boolean
}

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

export function NavDashboards({
  items,
}: {
  items: {
    title: string
    url: string
    icon?: LucideIcon
    isActive?: boolean
    items?: NavSubItem[]
  }[]
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Dashboards</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <Collapsible 
            key={item.title}
            asChild
            defaultOpen={item.isActive}
            className="group/collapsible cursor-pointer"
          >
            <SidebarMenuItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton tooltip={item.title} className="cursor-pointer rounded-bubble">
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                  <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {item.items?.map((subItem) => {
                    const Icon = subItem.icon
                    const content = subItem.iconOnly && Icon ? (
                      <Icon className="size-4 shrink-0" aria-hidden={false} />
                    ) : (
                      <span>{subItem.title}</span>
                    )
                    const key = subItem.url + (subItem.iconOnly ? "-icon" : subItem.title)
                    return (
                      <SidebarMenuSubItem key={key}>
                        <SidebarMenuSubButton asChild>
                          {subItem.url.startsWith("/") ? (
                            <Link to={subItem.url} aria-label={subItem.title}>
                              {content}
                            </Link>
                          ) : (
                            <a href={subItem.url} aria-label={subItem.title}>
                              {content}
                            </a>
                          )}
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    )
                  })}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
