import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { authApi } from "@/lib/api/auth"
import { useAuthStore, type SessionData } from "@/store/useAuthStore" // Importamos el Store

export function useLogin() {
  const navigate = useNavigate()
  const [isSyncing, setIsSyncing] = useState(true)
  const flowRanRef = useRef(false)

  // Extraemos las acciones y el estado del Store
  const { setInit, login, clearSessionOnly, nonce, token, username, remember } = useAuthStore()

  useEffect(() => {
    if (flowRanRef.current) return
    flowRanRef.current = true

    const runFlow = async () => {
      try {
        // 1. Handshake inicial (Init) para obtener el Hash/Nonce
        console.log("[useLogin] 1. Init: obteniendo hash...")
        const initResponse = await authApi.init()
        const hash = initResponse.data?.hash ? Number(initResponse.data.hash) : 0
        if (hash) setInit(hash)
        console.log("[useLogin] 1. Init OK, hash:", hash)

        // 2. Siempre validar con authApi.validateLogin (con credenciales guardadas o vacías). El backend intenta el login; si OK, sesión ya está activa.
        if (hash) {
          const payload = {
            username: username || "",
            token: token || "",
            remember: remember ?? false,
            hash,
          }
          console.log("[useLogin] 2. Validando sesión con validateLogin...", { tieneCredenciales: !!(username && token) })
          try {
            const res = await authApi.validateLogin(payload)
            if (res.statusCode === 200) {
              const sessionData = res.data.me
              if (!sessionData || typeof sessionData !== "object") {
                console.error("[useLogin] 2. Validate OK pero falta nodo 'me' en la respuesta:", res)
                toast.error("Respuesta inválida del servidor: falta información del usuario (me)")
                clearSessionOnly()
                return
              }
              console.log("[useLogin] 2. Validate OK → sesión activa, redirigiendo a Index")
              login(username || "", res.token ?? token ?? "", remember ?? false, sessionData as SessionData)
              toast.success("Sesión restaurada")
              navigate("/", { replace: true })
              return
            }
            console.log("[useLogin] 2. Validate respuesta no OK:", res.statusCode)
          } catch (err) {
            console.log("[useLogin] 2. Validate falló:", err)
          }
        }

        // 3. Validate dio error o no hay credenciales: limpiar store y mostrar formulario de login
        console.log("[useLogin] 3. Limpiando store y mostrando formulario de login")
        clearSessionOnly()
      } catch (err) {
        console.error("[useLogin] Error en flujo:", err)
        toast.error("Error al conectar con el servidor")
      } finally {
        setIsSyncing(false)
      }
    }

    runFlow()
  }, [])

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const username = formData.get("username") as string
    const password = formData.get("password") as string
    const remember = formData.get("remember") === "on"

    console.log("[useLogin] handleLogin: enviando login (username, remember, hash). El backend devuelve token = contraseña encriptada.")
    try {
      // authApi.login es el único que recibe usuario/contraseña y devuelve el token (contraseña encriptada) para guardar
      const res = await authApi.login({
        username,
        password,
        remember,
        hash: nonce || 0,
      })

      console.log("[useLogin] handleLogin: respuesta del login:", res)

      if (res.statusCode === 200) {
        const sessionData = res.data?.me
        if (!sessionData || typeof sessionData !== "object") {
          console.error("[useLogin] handleLogin OK pero falta nodo 'me' en la respuesta:", res.data)
          toast.error("Respuesta inválida del servidor: falta información del usuario (me)")
          return
        }
        console.log("[useLogin] handleLogin OK → guardando en store, redirigiendo a Index")
        login(username, res.data?.token ?? "", remember, sessionData as SessionData)
        toast.success("Sesión iniciada correctamente")
        navigate("/", { replace: true })
      } else {
        console.log("[useLogin] handleLogin respuesta no OK:", res.statusCode)
      }
    } catch (err: any) {
      console.log("[useLogin] handleLogin error:", err)
      toast.error(err.statusMsg || "Error al iniciar sesión")
    }
  }

  return { handleLogin, isValidatingSession: isSyncing }
}