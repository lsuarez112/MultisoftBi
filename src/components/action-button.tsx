import * as React from "react"
import { Button, type ButtonProps } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export interface ActionButtonProps extends ButtonProps {
  /**
   * Cuando es true, muestra spinner y deshabilita el botón hasta que llegue
   * la respuesta del backend. Usar en botones que disparan una acción async.
   */
  loading?: boolean
}

/**
 * Botón para acciones que esperan respuesta del backend.
 * Añade estado de carga (spinner + disabled) sin modificar el Button de ui.
 */
const ActionButton = React.forwardRef<HTMLButtonElement, ActionButtonProps>(
  ({ loading = false, disabled, children, ...props }, ref) => (
    <Button
      ref={ref}
      disabled={disabled || loading}
      aria-busy={loading}
      {...props}
    >
      {loading && <Spinner className="size-4 shrink-0" />}
      {children}
    </Button>
  )
)
ActionButton.displayName = "ActionButton"

export { ActionButton }
