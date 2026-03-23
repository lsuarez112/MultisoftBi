import { create } from 'zustand'
import { WIDGET_CONFIGS, DESIGN_WIDGET_CONFIGS, type WidgetType } from '@/components/dashboard/grid-structure/widgets/widgetConfig'
import { DEFAULT_ROW_HEIGHT_PX } from '@/components/dashboard/grid-structure/config'
export type { WidgetType }

/**
 * Estructura de la grilla DnD: orden de filas/contenedores e ítems por contenedor.
 * Permite rearmar la grilla, exportar, persistir, etc.
 */
export interface GridStructure {
  /** Lista ordenada de ids de las filas de nivel raíz. */
  orderedRowIds: string[]
  items: Record<string, string[]>
}

/** Propiedades de un nodo: tipo, tamaño y metadata futura. */
export interface GridNodeProps {
  type?: WidgetType
  widthPercent?: number
  heightPx?: number
}

// ---------------------------------------------------------------------------
// Definición de grilla en forma de árbol (refleja la jerarquía real de la grilla)
// ---------------------------------------------------------------------------

export interface GridNodeDef {
  id: string
  type?: WidgetType
  widthPercent?: number
  heightPx?: number
  children?: GridNodeDef[]
}

export interface GridRowDef {
  id: string
  heightPx: number
  children: GridNodeDef[]
}

export interface GridDef {
  rows: GridRowDef[]
}

/** Aplana un GridDef (árbol) a los mapas planos que usa el store internamente. */
export function flattenGridDef(def: GridDef) {
  const mainRows: string[] = []
  const items: Record<string, string[]> = {}
  const nodeProps: Record<string, GridNodeProps> = {}

  function walkChildren(parentId: string, children: GridNodeDef[] | undefined) {
    const list = children ?? []
    items[parentId] = list.map((c) => c.id)
    for (const child of list) {
      const props: GridNodeProps = {}
      if (child.type != null) props.type = child.type
      if (child.widthPercent != null) props.widthPercent = child.widthPercent
      if (child.heightPx != null) props.heightPx = child.heightPx
      nodeProps[child.id] = props

      if (child.children) {
        walkChildren(child.id, child.children)
      }
    }
  }

  const rows = def.rows ?? []
  for (const row of rows) {
    mainRows.push(row.id)
    nodeProps[row.id] = { type: 'row', heightPx: row.heightPx ?? DEFAULT_ROW_HEIGHT_PX }
    walkChildren(row.id, row.children)
  }

  return { mainRows, items, nodeProps }
}

/** Snapshot del diseño al entrar en modo edición; se restaura al cancelar. */
export interface EditModeSnapshot {
  orderedRowIds: string[]
  gridItems: Record<string, string[]>
  gridNodeProps: Record<string, GridNodeProps>
}

// Estado y acciones del store
interface GridState {
  isEditMode: boolean
  /** Lista ordenada de ids de las filas de nivel raíz. */
  orderedRowIds: string[]
  /** Por cada id de contenedor, lista ordenada de ids hijos. */
  gridItems: Record<string, string[]>
  /** Propiedades de cada nodo (tipo, tamaño, etc.). */
  gridNodeProps: Record<string, GridNodeProps>
  /** Estado guardado al entrar en edición; null si no estamos editando. */
  editModeSnapshot: EditModeSnapshot | null

  // Acciones
  toggleEditMode: () => void
  startEditMode: () => void
  saveEditMode: () => void
  cancelEditMode: () => void
  setGridStructure: (orderedRowIds: string[], items: Record<string, string[]>, oldOrderedRowIds?: string[]) => void
  /** Actualiza propiedades parciales de un nodo (tamaño, tipo, etc.). */
  setNodeProps: (id: string, props: Partial<GridNodeProps>) => void
  /** Vacía el tablero. Sale de modo edición si estaba activo. */
  clearBoard: () => void
  /**
   * Crea un nodo a partir de una entrada del catálogo y actualiza la
   * estructura de la grilla (orderedRowIds + gridItems + nodeProps) en una sola operación.
   */
  addWidgetFromCatalog: (input: {
    widgetType: WidgetType
    label: string
    key: string
    target:
    | { type: 'row-slot'; rowIndex: number }
    | { type: 'item-slot'; containerId: string; slotIndex: number }
  }) => void
  /** Elimina un nodo y todos sus descendientes de la grilla (sin confirmación). */
  removeNode: (id: string) => void
}

// TODO: obtener la definición de grilla desde el backend.
// Por ahora se usa un JSON local como fallback / demo.
import defaultGridJson from '@/data/demo-grid.json'

const {
  mainRows: initialOrderedRowIds,
  items: initialGridItems,
  nodeProps: initialGridNodeProps,
} = flattenGridDef(defaultGridJson as GridDef)

// Store
export const useGridStore = create<GridState>((set) => ({
  isEditMode: false,
  orderedRowIds: initialOrderedRowIds,
  gridItems: initialGridItems,
  gridNodeProps: initialGridNodeProps,
  editModeSnapshot: null,

  toggleEditMode: () =>
    set((state) => ({ isEditMode: !state.isEditMode })),

  startEditMode: () =>
    set((state) => ({
      isEditMode: true,
      editModeSnapshot: {
        orderedRowIds: [...state.orderedRowIds],
        gridItems: Object.fromEntries(
          Object.entries(state.gridItems).map(([k, v]) => [k, [...v]])
        ),
        gridNodeProps: Object.fromEntries(
          Object.entries(state.gridNodeProps).map(([k, v]) => [k, { ...v }])
        ),
      },
    })),

  saveEditMode: () =>
    set(() => ({ isEditMode: false, editModeSnapshot: null })),

  cancelEditMode: () =>
    set((state) => {
      const snap = state.editModeSnapshot
      if (!snap) {
        return { isEditMode: false, editModeSnapshot: null }
      }
      return {
        isEditMode: false,
        editModeSnapshot: null,
        orderedRowIds: [...snap.orderedRowIds],
        gridItems: Object.fromEntries(
          Object.entries(snap.gridItems).map(([k, v]) => [k, [...v]])
        ),
        gridNodeProps: Object.fromEntries(
          Object.entries(snap.gridNodeProps).map(([k, v]) => [k, { ...v }])
        ),
      }
    }),

  setGridStructure: (orderedRowIds, items, oldOrderedRowIds) =>
    set((state) => {
      if (!oldOrderedRowIds || oldOrderedRowIds.length !== orderedRowIds.length) {
        return { orderedRowIds: orderedRowIds, gridItems: items }
      }
      const nextProps = { ...state.gridNodeProps }
      for (let i = 0; i < orderedRowIds.length; i++) {
        const newId = orderedRowIds[i]
        const oldId = oldOrderedRowIds[i]
        nextProps[newId] = state.gridNodeProps[oldId] ?? { type: 'row', heightPx: DEFAULT_ROW_HEIGHT_PX }
      }
      for (const oldId of oldOrderedRowIds) {
        if (!orderedRowIds.includes(oldId)) delete nextProps[oldId]
      }
      return { orderedRowIds: orderedRowIds, gridItems: items, gridNodeProps: nextProps }
    }),

  setNodeProps: (id, props) =>
    set((state) => {
      // Activar en consola: window.__GRID_DEBUG = true
      if (typeof window !== 'undefined' && (window as unknown as { __GRID_DEBUG?: boolean }).__GRID_DEBUG) {
        console.log('[grid store] setNodeProps', { id, props })
      }
      return {
        gridNodeProps: {
          ...state.gridNodeProps,
          [id]: { ...state.gridNodeProps[id], ...props },
        },
      }
    }),

  clearBoard: () =>
    set(() => ({
      editModeSnapshot: null,
      orderedRowIds: [],
      gridItems: {},
      gridNodeProps: {},
    })),

  addWidgetFromCatalog: (input) => {
    set((state) => {
      let nextRowOrder = [...state.orderedRowIds]
      let nextItems: Record<string, string[]> = { ...state.gridItems }
      let nextProps: Record<string, GridNodeProps> = { ...state.gridNodeProps }

      const { widgetType, target } = input

      if (widgetType === 'row') {
        if (target.type !== 'row-slot') return state

        const newRowId = String(state.orderedRowIds.length)
        nextRowOrder = [
          ...state.orderedRowIds.slice(0, target.rowIndex),
          newRowId,
          ...state.orderedRowIds.slice(target.rowIndex),
        ]
        nextItems[newRowId] = []
        nextProps[newRowId] = { type: 'row', heightPx: DEFAULT_ROW_HEIGHT_PX }

        return { ...state, orderedRowIds: nextRowOrder, gridItems: nextItems, gridNodeProps: nextProps }
      }

      if (widgetType === 'column') {
        const newColumnId = `col-${Object.keys(state.gridItems).length}`
        const colWidthPercent = (DESIGN_WIDGET_CONFIGS.column.defaultW / 12) * 100

        if (target.type === 'row-slot') {
          const newRowId = String(state.orderedRowIds.length)
          nextRowOrder = [
            ...state.orderedRowIds.slice(0, target.rowIndex),
            newRowId,
            ...state.orderedRowIds.slice(target.rowIndex),
          ]
          nextItems[newRowId] = [newColumnId]
          nextItems[newColumnId] = []
          nextProps[newRowId] = { type: 'row', heightPx: DEFAULT_ROW_HEIGHT_PX }
          nextProps[newColumnId] = { type: 'column', widthPercent: colWidthPercent }

          return { ...state, orderedRowIds: nextRowOrder, gridItems: nextItems, gridNodeProps: nextProps }
        }

        if (target.type === 'item-slot') {
          const isTargetRow = state.orderedRowIds.includes(target.containerId)
          if (!isTargetRow) return state

          const current = nextItems[target.containerId] ?? []
          const safeIndex = Math.max(0, Math.min(target.slotIndex, current.length))
          nextItems[target.containerId] = [
            ...current.slice(0, safeIndex),
            newColumnId,
            ...current.slice(safeIndex),
          ]
          nextItems[newColumnId] = []
          nextProps[newColumnId] = { type: 'column', widthPercent: colWidthPercent }

          return { ...state, orderedRowIds: nextRowOrder, gridItems: nextItems, gridNodeProps: nextProps }
        }

        return state
      }

      // Resto de tipos: widget normal (gráfico, texto, etc.)
      const id = crypto.randomUUID()
      const config = WIDGET_CONFIGS[widgetType]
      const defaultWidthPercent = ((config?.defaultW ?? 6) / 12) * 100
      const defaultHeightPx = (config?.defaultH ?? 4) * 20

      if (target.type === 'row-slot') {
        const newRowId = String(state.orderedRowIds.length)
        nextRowOrder = [
          ...state.orderedRowIds.slice(0, target.rowIndex),
          newRowId,
          ...state.orderedRowIds.slice(target.rowIndex),
        ]
        nextItems[newRowId] = [id]
        nextProps[newRowId] = { type: 'row', heightPx: DEFAULT_ROW_HEIGHT_PX }
        nextProps[id] = { type: widgetType, widthPercent: defaultWidthPercent }
      } else {
        const current = nextItems[target.containerId] ?? []
        const safeIndex = Math.max(0, Math.min(target.slotIndex, current.length))
        nextItems[target.containerId] = [
          ...current.slice(0, safeIndex),
          id,
          ...current.slice(safeIndex),
        ]
        const isTargetRow = state.orderedRowIds.includes(target.containerId)
        if (isTargetRow) {
          nextProps[id] = { type: widgetType, widthPercent: defaultWidthPercent }
        } else {
          nextProps[id] = { type: widgetType, heightPx: defaultHeightPx }
        }
      }

      return { orderedRowIds: nextRowOrder, gridItems: nextItems, gridNodeProps: nextProps }
    })
  },

  removeNode: (id) =>
    set((state) => {
      const items = state.gridItems
      const order = state.orderedRowIds

      const toRemove = new Set<string>()
      function collect(id: string) {
        toRemove.add(id)
        const childIds = items[id] ?? []
        for (const c of childIds) collect(c)
      }
      collect(id)

      const isRow = order.includes(id)
      let nextRowOrder = state.orderedRowIds
      const nextItems = { ...items }
      const nextProps = { ...state.gridNodeProps }

      if (isRow) {
        nextRowOrder = order.filter((r) => r !== id)
      } else {
        for (const [parentId, childIds] of Object.entries(items)) {
          if (childIds.includes(id)) {
            nextItems[parentId] = childIds.filter((c) => c !== id)
            break
          }
        }
      }

      for (const key of toRemove) {
        delete nextItems[key]
        delete nextProps[key]
      }

      return { orderedRowIds: nextRowOrder, gridItems: nextItems, gridNodeProps: nextProps }
    }),
}))
