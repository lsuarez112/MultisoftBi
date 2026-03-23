import { create } from 'zustand'
import type {
  QueriesItem,
  QueriesConfigKeyword,
  QueriesConfigColumn,
  QueryTable,
  QueryReportComponent,
} from '@/lib/api/queries'
import type { WidgetConfig } from '@/lib/widgetModels'

export type QueriesConfigState = {
  keyWords: QueriesConfigKeyword[]
  columnNames: QueriesConfigColumn[]
  components?: QueryReportComponent[]
}

interface QueriesState {
  queries: QueriesItem[]
  tables: QueryTable[]
  selectedQueryId: string | null
  config: QueriesConfigState | null
  /** Config del widget en edición; usado para formulario y live preview. */
  editingWidgetConfig: WidgetConfig | null

  setQueries: (items: QueriesItem[]) => void
  setTables: (tables: QueryTable[]) => void
  setSelectedQueryId: (id: string | null) => void
  setConfig: (config: QueriesConfigState | null) => void
  setEditingWidgetConfig: (config: WidgetConfig | null) => void
  /** Actualiza las propiedades del widget en edición (fusiona con el actual). Live preview se re-renderiza. */
  updateWidgetProperties: (widgetId: string, newProperties: Record<string, unknown>) => void
}

export const useQueriesStore = create<QueriesState>((set) => ({
  queries: [],
  tables: [],
  selectedQueryId: null,
  config: null,
  editingWidgetConfig: null,

  setQueries: (items) => set({ queries: items }),
  setTables: (tables) => set({ tables }),

  setSelectedQueryId: (id) =>
    set({
      selectedQueryId: id,
      ...(id === null ? { config: null } : {}),
    }),

  setConfig: (config) => set({ config }),
  setEditingWidgetConfig: (config) => set({ editingWidgetConfig: config }),

  updateWidgetProperties: (widgetId, newProperties) =>
    set((state) => {
      const current = state.editingWidgetConfig
      if (!current) return state
      if (current.id && current.id !== widgetId) return state
      if (!current.id && widgetId !== "editing" && widgetId !== "") return state
      const updated = current.cloneWithProperties({ ...current.toSQLConfig(), ...newProperties })
      return { editingWidgetConfig: updated }
    }),
}))
