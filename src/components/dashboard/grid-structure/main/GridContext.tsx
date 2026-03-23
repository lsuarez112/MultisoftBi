import { createContext, useContext } from 'react'
import type { GridNodeProps } from '@/store/useGridStore'

export interface GridContextValue {
  mainGridWidth: number
  gridNodeProps: Record<string, GridNodeProps>
  setNodeProps: (id: string, props: Partial<GridNodeProps>) => void
  isEditMode?: boolean
}

const GridContext = createContext<GridContextValue | null>(null)

export const GridContextProvider = GridContext.Provider

export function useGridContext(): GridContextValue {
  const ctx = useContext(GridContext)
  if (!ctx) {
    throw new Error('useGridContext must be used within GridContextProvider')
  }
  return ctx
}
