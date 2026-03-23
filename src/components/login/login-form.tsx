import * as React from "react"
import { Eye, EyeOff, Loader2, Lock, User } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

export function LoginForm({
  className,
  onSubmit,
  ...props
}: React.ComponentProps<"form">) {
  const [showPassword, setShowPassword] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [remember, setRemember] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await onSubmit?.(e)
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      e.currentTarget.requestSubmit()
    }
  }

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Inicia sesión en tu cuenta</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Ingresa tu usuario y contraseña para acceder
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor="username">Usuario</FieldLabel>
          <InputGroup className="rounded-bubble [clip-path:inset(0_round_1rem)]">
            <InputGroupAddon className="text-muted-foreground">
              <User />
            </InputGroupAddon>
            <InputGroupInput
              id="username"
              name="username"
              type="text"
              placeholder="usuario"
              required
              autoComplete="username"
              disabled={isLoading}
            />
          </InputGroup>
        </Field>
        <Field>
          <div className="flex items-center">
            <FieldLabel htmlFor="password">Contraseña</FieldLabel>
            <a
              href="#"
              className="ml-auto text-sm underline-offset-4 hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </a>
          </div>
          <InputGroup className="rounded-bubble">
            <InputGroupAddon className="text-muted-foreground">
              <Lock />
            </InputGroupAddon>
            <InputGroupInput
              id="password"
              name="password"
              placeholder="contraseña"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              disabled={isLoading}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                title={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                size="icon-xs"
                onClick={() => setShowPassword((v) => !v)}
                type="button"
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <div className="flex items-center gap-2">
            {remember  && (
              <input type="hidden" name="remember" value="on" />
            )}
            <Checkbox
              id="remember"
              checked={remember}
              onCheckedChange={(checked) => setRemember(checked === true)}
              disabled={isLoading}
              aria-label="Recordarme"
            />
            <FieldLabel
              htmlFor="recordarme"
              className="cursor-pointer font-normal"
              onClick={() => !isLoading && setRemember((v) => !v)}
            >
              Recordarme
            </FieldLabel>
          </div>
        </Field>
        <Field>
          <Button
            type="submit"
            className="rounded-bubble"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Cargando...
              </>
            ) : (
              "Iniciar sesión"
            )}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
