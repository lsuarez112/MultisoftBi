import { useEffect, useRef, useState } from 'react'

export function useContainerWidth() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [width, setWidth] = useState(0)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? el.getBoundingClientRect().width
      setWidth(Math.max(0, Math.floor(w)))
    })

    ro.observe(el)
    setWidth(Math.max(0, Math.floor(el.getBoundingClientRect().width)))

    return () => ro.disconnect()
  }, [])

  return { width, containerRef, mounted }
}
