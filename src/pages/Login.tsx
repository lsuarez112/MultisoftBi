import { Loader } from "@/components/layout/Loader"
import { LoginForm } from "@/components/login/login-form"
import { Card, CardContent } from "@/components/ui/card"
import { useLogin } from "@/hooks/useLogin"

export default function LoginPage() {
  const { handleLogin, isValidatingSession } = useLogin()

  if (isValidatingSession) {
    return <Loader title="Verificando credenciales..." />
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="bg-muted relative hidden lg:block">
        <img
          src="/bkg.jpg"
          alt="Oficina moderna - equipo colaborando"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div className="bg-muted flex min-h-svh flex-1 flex-col p-6 md:p-10">
        <div className="flex flex-1 flex-col items-center justify-center gap-6">
          <div className="flex w-full max-w-sm flex-col gap-6">
            <a
              href="https://multisoft.com.ar"
              target="_blank"
              className="flex items-center gap-2 self-center font-medium"
            >
              <img src="/favicon.ico" alt="MultisoftBI" className="h-8 w-8" />
              Multisoft Bi
            </a>
            <Card className="rounded-bubble-lg">
              <CardContent className="pt-6">
                <LoginForm onSubmit={handleLogin} />
              </CardContent>
            </Card>
          </div>
        </div>
        <p className="text-center text-xs text-muted-foreground">
          © 2025 MultiSoft. Todos los derechos reservados.
        </p>
      </div>
    </div>
  )
}
