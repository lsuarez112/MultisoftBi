import { useRef, useState, useEffect, useCallback } from 'react'

export interface MainGridMeasure {
  ref: React.RefObject<HTMLDivElement | null>
  width: number
}

/**
 * Mide el ancho del contenedor main-grid via ResizeObserver.
 */
export function useMainGridWidth(): MainGridMeasure {
  const ref = useRef<HTMLDivElement | null>(null)
  const [width, setWidth] = useState(0)

  const measure = useCallback(() => {
    if (ref.current) {
      const w = ref.current.offsetWidth
      setWidth((prev) => (prev !== w ? w : prev))
    }
  }, [])

  useEffect(() => {
    measure()
    if (!ref.current) return

    const ro = new ResizeObserver(() => measure())
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [measure])

  return { ref, width }
}
