import React from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { LayoutTemplate, type LucideIcon } from 'lucide-react'
import type { WidgetType } from '@/store/useGridStore'
import type { DashboardWidget } from '@/store/useGridStore'
import { COMPONENT_CATALOG, DESIGN_ELEMENTS_CATALOG } from './widgetCatalogData'

const TYPE_TO_ICON: Partial<Record<WidgetType, LucideIcon>> = {}
COMPONENT_CATALOG.forEach((e) => { TYPE_TO_ICON[e.type] = e.icon })
DESIGN_ELEMENTS_CATALOG.forEach((e) => { TYPE_TO_ICON[e.type] = e.icon })

const FALLBACK_ICON = LayoutTemplate

/** Etiqueta para el badge al arrastrar desde el grid: row/column fijos, resto = título del widget */
export function getWidgetDragLabel(widget: DashboardWidget): string {
  if (widget.type === 'row') return 'Fila'
  if (widget.type === 'column') return 'Columna'
  return widget.title
}

export function getIconForType(type: WidgetType): LucideIcon {
  return TYPE_TO_ICON[type] ?? FALLBACK_ICON
}

/** Crea un nodo DOM con aspecto Badge outline: icono y luego nombre (sin estilos ghost). */
function createBadgeDragElement(label: string, Icon: LucideIcon): HTMLDivElement {
  const badge = document.createElement('div')
  badge.setAttribute('data-drag-badge', 'true')
  badge.className = 'rounded-bubble'
  Object.assign(badge.style, {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    paddingLeft: '10px',
    paddingRight: '8px',
    paddingTop: '4px',
    paddingBottom: '4px',
    border: '1px solid var(--border)',
    fontSize: '12px',
    fontWeight: '600',
    color: 'var(--foreground)',
    background: 'var(--background)',
    whiteSpace: 'nowrap',
    boxShadow: 'none',
    opacity: '1',
  })

  const iconWrap = document.createElement('span')
  iconWrap.style.display = 'inline-flex'
  iconWrap.style.flexShrink = '0'
  badge.appendChild(iconWrap)

  const textSpan = document.createElement('span')
  textSpan.textContent = label
  badge.appendChild(textSpan)

  const root = createRoot(iconWrap)
  flushSync(() => {
    root.render(React.createElement(Icon, { className: 'size-3.5', 'aria-hidden': true }))
  })

  return badge
}

/**
 * Aplica como imagen de arrastre un Badge (outline): icono + nombre, clase rounded-bubble, sin ghost.
 * Imagen distinta al elemento que se arrastra; el nodo se mantiene un instante para que el navegador la capture.
 */
export function applyBadgeDragImage(
  e: React.DragEvent | DragEvent,
  label: string,
  Icon: LucideIcon
): void {
  const dt = e.dataTransfer
  if (!dt) return

  const el = createBadgeDragElement(label, Icon)
  el.style.position = 'fixed'
  el.style.left = '-9999px'
  el.style.top = '0'
  document.body.appendChild(el)

  const w = el.offsetWidth
  const h = el.offsetHeight
  dt.setDragImage(el, Math.min(w / 2, 80), h / 2)

  setTimeout(() => {
    if (el.parentNode) document.body.removeChild(el)
  }, 0)
}
