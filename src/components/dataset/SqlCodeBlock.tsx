"use client"

import type { ComponentType, CSSProperties } from "react"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

export interface SqlCodeBlockProps {
  /** Código SQL a mostrar con resaltado de sintaxis */
  code: string
  /** Clases adicionales para el contenedor pre */
  className?: string
}


type LoadedHighlighter = {
  Prism: ComponentType<Record<string, unknown>>
  style: Record<string, CSSProperties>
}

/**
 * Bloque de código SQL con resaltado de sintaxis (react-syntax-highlighter + Prism).
 * Si el paquete no está instalado, muestra el código en <pre> sin resaltar.
 */
export function SqlCodeBlock({ code, className }: SqlCodeBlockProps) {
  const [loaded, setLoaded] = useState<LoadedHighlighter | null>(null)

  useEffect(() => {
    Promise.all([
      import("react-syntax-highlighter"),
      import("react-syntax-highlighter/dist/esm/styles/prism"),
    ])
      .then(([mod, styles]) => {
        const style = styles?.oneDark
        if (mod?.Prism && style && typeof style === "object" && Object.keys(style).length > 0) {
          const Prism = mod.Prism
          const styleObj = style as Record<string, CSSProperties>
          requestAnimationFrame(() => {
            setLoaded({ Prism, style: styleObj })
          })
        }
      })
      .catch(() => {})
  }, [])

  if (loaded) {
    const { Prism: Highlighter, style } = loaded
    return (
      <Highlighter
        language="sql"
        style={style}
        wrapLongLines
        customStyle={{
          margin: 0,
          padding: 0,
          background: "transparent",
          fontSize: "0.875rem",
          lineHeight: "1.6",
        }}
        codeTagProps={{
          style: { background: "transparent" },
          className: "font-mono text-left whitespace-pre-wrap break-words",
        }}
        className={cn("overflow-auto text-left", className)}
      >
        {code}
      </Highlighter>
    )
  }

  return (
    <pre
      className={cn(
        "overflow-auto text-left font-mono text-sm leading-relaxed whitespace-pre-wrap break-words text-muted-foreground",
        className
      )}
    >
      <code>{code}</code>
    </pre>
  )
}
