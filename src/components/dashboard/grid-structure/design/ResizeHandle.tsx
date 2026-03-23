/**
 * Handles custom para resize (re-resizable).
 * Estilo: borde gris, fondo blanco, rounded-bubble.
 * Corner: cuña/semiluna en la esquina, mismo radio y grosor (6px) que los otros.
 * Usar handleStyles en Resizable para que el área efectiva de arrastre sea solo el handle.
 */

export const HANDLE_SIZE_PX = 6
export const HANDLE_BAR_WIDTH_PX = 60

const HANDLE_SIZE = HANDLE_SIZE_PX
const handleClass = 'border border-gray-300 bg-white rounded-bubble z-10'

/** Barra vertical centrada (mismo criterio que bottom: solo esta zona inicia el resize). */
export function ResizeHandleRight() {
  return (
    <div
      className={handleClass}
      style={{
        width: HANDLE_SIZE,
        height: HANDLE_BAR_WIDTH_PX,
        margin: 'auto 0',
        cursor: 'ew-resize',
      }}
      title="Redimensionar ancho"
    />
  )
}

/** Barra centrada (un solo div); solo esta zona inicia el resize. */
export function ResizeHandleBottom() {
  return (
    <div
      className={handleClass}
      style={{
        width: HANDLE_BAR_WIDTH_PX,
        height: HANDLE_SIZE,
        margin: '0 auto',
        cursor: 'ns-resize',
      }}
      title="Redimensionar alto"
    />
  )
}

/** Cuña curva en la esquina inferior derecha: un solo arco con grosor 6px y extremos redondeados (rounded-bubble). */
export const CORNER_HANDLE_SIZE_PX = 24

export function ResizeHandleCorner() {
  // Un solo arco de 90° (esquina) con trazo grueso y linecap redondo = cuña continua tipo semiluna
  const size = CORNER_HANDLE_SIZE_PX
  const r = size
  const strokeW = HANDLE_SIZE_PX

  return (
    <div
      className="relative z-10 overflow-visible"
      style={{ width: size, height: size, cursor: 'nwse-resize' }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="block overflow-visible"
        style={{ position: 'absolute', right: 0, bottom: 0 }}
      >
        <path
          d={`M 0 ${r} A ${r} ${r} 0 0 1 ${r} 0`}
          fill="none"
          strokeWidth={strokeW}
          strokeLinecap="round"
          transform={`rotate(180 ${size / 2} ${size / 2})`}
          style={{ stroke: 'rgb(209, 213, 219)' }}
        />
      </svg>
    </div>
  )
}
