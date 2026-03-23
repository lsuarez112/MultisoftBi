"use client"

import { useMemo } from "react"
import { Editor, type OnMount } from "@monaco-editor/react"

import { cn } from "@/lib/utils"

export interface MonacoSqlEditorProps {
  value: string
  onChange: (value: string) => void
  ariaLabel?: string
  className?: string
  onMount?: OnMount
}

export function MonacoSqlEditor({
  value,
  onChange,
  ariaLabel = "Editor SQL",
  className,
  onMount,
}: MonacoSqlEditorProps) {
  const options = useMemo(
    () => ({
      minimap: { enabled: false },
      fontSize: 14,
      scrollBeyondLastLine: false,
      wordWrap: "on",
      lineNumbers: "on",
      automaticLayout: true,
      tabSize: 2,
      formatOnPaste: true,
      formatOnType: true,
    }),
    []
  )

  return (
    <div
      className={cn(
        "overflow-hidden rounded-bubble border border-border bg-muted/50",
        "shadow-[inset_0_2px_6px_rgba(0,0,0,0.08)] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.2)]",
        className
      )}
      aria-label={ariaLabel}
    >
      <Editor
        height="100%"
        language="sql"
        value={value}
        onChange={(v) => onChange(v ?? "")}
        options={options}
        onMount={onMount}
      />
    </div>
  )
}

