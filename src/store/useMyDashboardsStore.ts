import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import type { DashboardInfoItem } from '@/lib/api/my-dashboards'

interface DashboardsState {
  dashboards: DashboardInfoItem[]

  setDashboards: (items: DashboardInfoItem[]) => void
  toggleFavorite: (id: string) => void
}

export const useDashboardsStore = create<DashboardsState>((set) => ({
  dashboards: [],

  setDashboards: (items) => set({ dashboards: items }),

  toggleFavorite: (id) =>
    set((state) => ({
      dashboards: state.dashboards.map((d) =>
        d.id === id ? { ...d, favorite: !d.favorite } : d
      ),
    })),
}))

/** Selector: dashboards con favorite === true (usa useShallow para evitar bucle por nueva referencia) */
export function useFavoritos() {
  return useDashboardsStore(
    useShallow((state) => state.dashboards.filter((d) => d.favorite))
  )
}

/** Selector: dashboards con favorite === false (usa useShallow para evitar bucle por nueva referencia) */
export function useOtros() {
  return useDashboardsStore(
    useShallow((state) => state.dashboards.filter((d) => !d.favorite))
  )
}
