/**
 * Asignación automática de colores para gráficos.
 * Usa las 5 clases CSS --chart-1 a --chart-5 y hace ciclo cuando hay más de 5 categorías/series.
 */

const CHART_COLOR_COUNT = 5

/**
 * Devuelve un mapa clave → color (var(--chart-N)) ciclando entre las 5 clases.
 * La 6.ª serie usa el mismo color que la 1.ª, etc.
 */
export function getChartColorsForSeries(keys: string[]): Record<string, string> {
  return keys.reduce<Record<string, string>>((acc, key, index) => {
    acc[key] = `var(--chart-${(index % CHART_COLOR_COUNT) + 1})`
    return acc
  }, {})
}
