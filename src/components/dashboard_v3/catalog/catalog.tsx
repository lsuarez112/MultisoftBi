import { useMemo, useState } from 'react'
import { Layout, LayoutDashboard, Search } from 'lucide-react'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent } from '@/components/ui/card'
import { ChartCatalogCard } from './cards/ChartCard'
import { DesignElementCatalogCard } from './cards/DesignElementCard'
import { CHART_WIDGETS, LAYOUT_WIDGETS } from './data'
import { useDashboardStoreV3 } from '@/store/useDashboardStoreV3'
import type { WidgetDefinition } from './types'

function normalizeForSearch(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
}

export function WidgetCatalog() {
  const { isEditMode, layoutTree } = useDashboardStoreV3()
  const [componentSearch, setComponentSearch] = useState('')

  const placedChartTypes = useMemo(() => {
    return new Set(
      Object.values(layoutTree.nodes)
        .filter((n) => n.type === 'CHART' && n.meta?.widgetKey)
        .map((n) => n.meta!.widgetKey as string)
    )
  }, [layoutTree])

  const filteredComponents = useMemo(() => {
    const q = normalizeForSearch(componentSearch).trim()
    if (!q) return CHART_WIDGETS

    return CHART_WIDGETS.filter((item: WidgetDefinition) => {
      return (
        normalizeForSearch(item.label).includes(q) ||
        normalizeForSearch(item.type).includes(q) ||
        normalizeForSearch(item.badge.label).includes(q) ||
        (item.description ? normalizeForSearch(item.description).includes(q) : false)
      )
    })
  }, [componentSearch])

  // MVP v2: por ahora permitimos múltiples, excepto que quieras reactivar restricción por type.
  const isChartDisabled = (type: string) => placedChartTypes.has(type)

  const isDesignDisabled = (type: string) => type !== 'row'

  if (!isEditMode) return null

  return (
    <Card className="h-full flex min-h-0 flex-col overflow-hidden rounded-bubble shadow-sm">
      <CardContent className="flex min-h-0 flex-1 p-3">
        <Tabs defaultValue="componentes" className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <TabsList className="h-9 w-full shrink-0 rounded-bubble bg-gray-200 p-1">
          <TabsTrigger value="componentes" className="flex-1 gap-2 rounded-bubble cursor-pointer hover:text-foreground">
            <LayoutDashboard className="size-4" />
            Componentes
          </TabsTrigger>
          <TabsTrigger value="diseno" className="flex-1 gap-2 rounded-bubble cursor-pointer hover:text-foreground">
            <Layout className="size-4" />
            Elementos de Diseño
          </TabsTrigger>
        </TabsList>

        <TabsContent value="componentes" className="mt-3 flex min-h-0 flex-1 flex-col overflow-hidden data-[state=inactive]:hidden">
          <div className="relative shrink-0">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
              type="search"
              placeholder="Buscar componentes..."
              className="rounded-bubble pl-9"
              value={componentSearch}
              onChange={(e) => setComponentSearch(e.target.value)}
              aria-label="Buscar componentes"
            />
          </div>

          <ScrollArea className="mt-2 min-h-0 flex-1">
            <div className="flex flex-col gap-2 pr-4">
              {filteredComponents.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">Ningún componente coincide con la búsqueda.</p>
              ) : (
                filteredComponents.map((item) => (
                  <ChartCatalogCard
                    key={item.type}
                    item={item}
                    disabled={isChartDisabled(item.type)}
                  />
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="diseno" className="mt-3 flex min-h-0 flex-1 flex-col overflow-hidden data-[state=inactive]:hidden">
          <ScrollArea className="mt-1 min-h-0 flex-1">
            <div className="flex flex-col gap-2 pr-4">
              {LAYOUT_WIDGETS.map((item) => (
                <DesignElementCatalogCard
                  key={item.type}
                  item={item}
                  disabled={isDesignDisabled(item.type)}
                />
              ))}
            </div>
          </ScrollArea>
        </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
