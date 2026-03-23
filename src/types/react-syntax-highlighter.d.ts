declare module "react-syntax-highlighter" {
  import type { ComponentType, CSSProperties, ReactNode } from "react"

  export interface SyntaxHighlighterProps {
    language?: string
    style?: Record<string, CSSProperties>
    wrapLongLines?: boolean
    customStyle?: CSSProperties
    codeTagProps?: { style?: CSSProperties; className?: string; [key: string]: unknown }
    preTag?: string | ComponentType<{ children?: ReactNode; [key: string]: unknown }>
    className?: string
    children?: string
  }

  export const Prism: ComponentType<SyntaxHighlighterProps>
}

declare module "react-syntax-highlighter/dist/esm/styles/prism" {
  import type { CSSProperties } from "react"
  export const oneDark: Record<string, CSSProperties>
}
