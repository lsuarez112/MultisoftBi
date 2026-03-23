import React, { useMemo, useState } from 'react';
import { Layout, LayoutDashboard, Search } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { ChartCatalogCard } from './cards/ChartCard';
import { DesignElementCatalogCard } from './cards/DesignElementCard';
import { CHART_COMPONENTS, DESIGN_COMPONENTS } from './catalogData';

function normalizeForSearch(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

export const Catalog: React.FC = () => {
  const [componentSearch, setComponentSearch] = useState('');

  const filteredComponents = useMemo(() => {
    const q = normalizeForSearch(componentSearch).trim();
    if (!q) return CHART_COMPONENTS;

    return CHART_COMPONENTS.filter((item) => {
      return (
        normalizeForSearch(item.label).includes(q) ||
        normalizeForSearch(item.type).includes(q) ||
        normalizeForSearch(item.badge.label).includes(q) ||
        (item.description ? normalizeForSearch(item.description).includes(q) : false)
      );
    });
  }, [componentSearch]);

  return (
    <div className="w-96 h-full p-2 bg-slate-50 border-l border-slate-200 shrink-0 flex flex-col">
      <Card className="h-full flex min-h-0 flex-col overflow-hidden rounded-bubble shadow-sm bg-white/50 backdrop-blur-sm">
        <CardContent className="flex min-h-0 flex-1 p-3">
          <Tabs defaultValue="componentes" className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <TabsList className="h-9 w-full shrink-0 rounded-bubble bg-gray-200 p-1">
              <TabsTrigger value="componentes" className="flex-1 gap-2 rounded-bubble cursor-pointer hover:text-foreground">
                <LayoutDashboard className="size-4" />
                Componentes
              </TabsTrigger>
              <TabsTrigger value="diseno" className="flex-1 gap-2 rounded-bubble cursor-pointer hover:text-foreground">
                <Layout className="size-4" />
                Diseño
              </TabsTrigger>
            </TabsList>

            <TabsContent value="componentes" className="mt-3 flex min-h-0 flex-1 flex-col overflow-hidden data-[state=inactive]:hidden">
              <div className="relative shrink-0">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                <Input
                  type="search"
                  placeholder="Buscar componentes..."
                  className="rounded-bubble pl-9 bg-white"
                  value={componentSearch}
                  onChange={(e) => setComponentSearch(e.target.value)}
                  aria-label="Buscar componentes"
                />
              </div>

              <ScrollArea className="mt-4 min-h-0 flex-1">
                <div className="flex flex-col gap-3 pr-4 pb-4">
                  {filteredComponents.length === 0 ? (
                    <p className="py-4 text-center text-sm text-muted-foreground">Ningún componente coincide con la búsqueda.</p>
                  ) : (
                    filteredComponents.map((item, idx) => (
                      <ChartCatalogCard
                        key={`chart-${idx}`}
                        item={item}
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="diseno" className="mt-3 flex min-h-0 flex-1 flex-col overflow-hidden w-full data-[state=inactive]:hidden">
              <ScrollArea className="mt-1 min-h-0 flex-1 w-full overflow-x-hidden">
                <div className="flex flex-col gap-3 pr-4 pb-4 w-full overflow-x-hidden">
                  {DESIGN_COMPONENTS.map((item, idx) => (
                    <DesignElementCatalogCard
                      key={`design-${idx}`}
                      item={item}
                    />
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};
