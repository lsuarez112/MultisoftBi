export function getWidgetDropData(dataTransfer?: DataTransfer | null) {
  let widgetKindRaw = dataTransfer?.getData('widgetKind') || dataTransfer?.getData('widgetType') || ''
  let widgetKey = dataTransfer?.getData('widgetKey') || ''

  if (!widgetKindRaw || !widgetKey) {
    const raw =
      dataTransfer?.getData('application/x-dashboard-widget') ||
      dataTransfer?.getData('text/plain') ||
      ''
    try {
      const parsed = JSON.parse(raw) as { widgetKind?: string; widgetKey?: string }
      widgetKindRaw = widgetKindRaw || parsed.widgetKind || ''
      widgetKey = widgetKey || parsed.widgetKey || ''
    } catch {
      // noop
    }
  }

  const widgetKind = widgetKindRaw === 'CONTAINER' ? 'CONTAINER' : 'CHART'
  return { widgetKind, widgetKey: widgetKey || undefined }
}

