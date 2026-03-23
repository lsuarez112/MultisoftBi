import { Outlet, Link, useLocation } from 'react-router-dom'
import { Calendar, Database, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { useLayoutValidate } from '@/hooks/useLayoutValidate'
import { Loader } from '@/components/layout/Loader'
import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/sidebar/app-sidebar'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'

/** SessionData puede incluir avatar/email si el backend los envía */
function userFromSession(
  sessionData: ReturnType<typeof useAuthStore.getState>['sessionData'],
  username: string | null
) {
  const name = sessionData?.displayName ?? username ?? 'Usuario'
  const extended = sessionData as { avatar?: string; email?: string } | null
  return {
    name,
    email: extended?.email ?? username ?? '',
    avatar: extended?.avatar ?? '',
  }
}

const PAGE_TITLES: Record<string, string> = {
  '/datasets': 'Gestión de Consultas Dinámicas',
}

export function Layout() {
  const location = useLocation()
  const pageTitle = PAGE_TITLES[location.pathname]
  const { isValidating } = useLayoutValidate()
  const logout = useAuthStore((state) => state.logout)
  const sessionData = useAuthStore((state) => state.sessionData)
  const username = useAuthStore((state) => state.username)

  const user = userFromSession(sessionData, username)

  if (isValidating) {
    return <Loader title="Verificando sesión..." />
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="bg-sidebar">
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-4 py-2 bg-sidebar text-sidebar-foreground transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1 cursor-pointer" />
            <Separator orientation="vertical" className="h-4" />
            {false && (
              <NavigationMenu>
                <NavigationMenuList>
                  <NavigationMenuItem>
                    <NavigationMenuTrigger>Fechas</NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <ul className="w-[200px] p-2">
                        <li>
                          <NavigationMenuLink asChild>
                            <Link
                              to="#"
                              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
                            >
                              <Calendar className="h-4 w-4" />
                              <span className="pl-2">Opción de Fecha</span>
                            </Link>
                          </NavigationMenuLink>
                        </li>
                      </ul>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                </NavigationMenuList>
              </NavigationMenu>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 rounded-full focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                <Avatar className="h-8 w-8 cursor-pointer">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56" sideOffset={5}>
              <div className="flex items-center gap-2 p-2">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col overflow-hidden">
                  <span className="truncate text-sm font-medium">{user.name}</span>
                  {user.email && (
                    <span className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </span>
                  )}
                </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/datasets" className="flex items-center cursor-pointer">
                  <Database className="mr-2 h-4 w-4" />
                  <span>Datasets</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => logout()}
                className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Cerrar sesión</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <div className="flex min-w-0 flex-1 flex-col gap-2 overflow-hidden p-4">
          {pageTitle ? (
            <h1 className="shrink-0 text-xl font-semibold tracking-tight text-foreground">
              {pageTitle}
            </h1>
          ) : null}
          <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
            <Outlet />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}