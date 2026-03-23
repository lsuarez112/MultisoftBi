import type { WidgetDefinition, WidgetType } from './types'
import { WIDGET_REGISTRY } from './data'

/**
 * Obtiene la configuración completa de un widget por su tipo.
 * Útil para el `onWidgetDrop` del Store.
 */
export const getWidgetDefinition = (type: WidgetType): WidgetDefinition => {
  const definition = WIDGET_REGISTRY[type]
  if (!definition) {
    throw new Error(`MultiSoft Error: Tipo de widget "${type}" no reconocido en el registro.`)
  }
  return definition
};

/**
 * Helper rápido para las dimensiones iniciales en RGL
 */
export const getInitialDimensions = (type: WidgetType) => {
  const { dimensions } = getWidgetDefinition(type)
  return dimensions
}