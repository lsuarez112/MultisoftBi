import { useState, useMemo } from 'react'
import { Layout, LayoutDashboard, Search } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ChartCatalogCard } from './cards/ChartCard'
import { DesignElementCatalogCard } from './cards/DesignElementCard'
import { COMPONENT_CATALOG, DESIGN_ELEMENTS_CATALOG, CHART_CATALOG_TYPES } from './widgetCatalogData'

function normalizeForSearch(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
}

export interface WidgetCatalogProps {
  /** Tipos de gráficos ya colocados en el dashboard (para deshabilitar la card y evitar duplicados). */
  placedChartTypes?: string[]
}

export function WidgetCatalog({ placedChartTypes = [] }: WidgetCatalogProps) {
  const [componentSearch, setComponentSearch] = useState('')
  const placedSet = useMemo(() => new Set(placedChartTypes), [placedChartTypes])

  const filteredComponents = useMemo(() => {
    const q = normalizeForSearch(componentSearch).trim()
    if (!q) return COMPONENT_CATALOG
    return COMPONENT_CATALOG.filter(
      (item) =>
        normalizeForSearch(item.label).includes(q) ||
        normalizeForSearch(item.key).includes(q) ||
        normalizeForSearch(item.badgeLabel).includes(q) ||
        (item.description && normalizeForSearch(item.description).includes(q))
    )
  }, [componentSearch])

  const isChartDisabled = (type: string) =>
    CHART_CATALOG_TYPES.includes(type as (typeof CHART_CATALOG_TYPES)[number]) && placedSet.has(type)

  return (
    <div className="my-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-bubble bg-card text-card-foreground shadow-sm">
      <Tabs defaultValue="componentes" className="flex min-h-0 flex-1 flex-col overflow-hidden p-3">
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
                    key={item.key}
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
              {DESIGN_ELEMENTS_CATALOG.map((item) => (
                <DesignElementCatalogCard key={item.key} item={item} />
              ))}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  )
}
