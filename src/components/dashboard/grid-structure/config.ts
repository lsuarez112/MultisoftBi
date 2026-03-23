/**
 * Configuracion global de la grilla.
 * Ancho de nodos se almacena como porcentaje del contenedor padre (0-100).
 * Alto de nodos (rows, items en columns) se almacena en px.
 */

/** Alto minimo por defecto para un row nuevo (px). */
export const DEFAULT_ROW_HEIGHT_PX = 100

/** Alto maximo permitido para una row (px); evita que bounds="parent" impida agrandar. */
export const MAX_ROW_HEIGHT_PX = 600

/** Ancho minimo de un nodo en px. */
export const MIN_NODE_WIDTH_PX = 40

/** Alto minimo de un nodo en px. */
export const MIN_NODE_HEIGHT_PX = 40

export function widthPercentToPx(percent: number, parentWidth: number): number {
  return (percent / 100) * parentWidth
}

export function widthPxToPercent(px: number, parentWidth: number): number {
  return (px / parentWidth) * 100
}
