import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { authApi } from "@/lib/api/auth"
import { useAuthStore, type SessionData } from "@/store/useAuthStore"

/**
 * Valida la sesión al montar el Layout (Index, Dashboard, Config).
 * Muestra loader hasta que validate responda; si falla, limpia sesión y redirige a /login.
 * Usa ref para ejecutar una sola vez (evitar doble ejecución por StrictMode).
 */
export function useLayoutValidate() {
  const navigate = useNavigate()
  const [isValidating, setIsValidating] = useState(true)
  const flowRanRef = useRef(false)

  useEffect(() => {
    if (flowRanRef.current) return
    flowRanRef.current = true

    const runValidate = async () => {
      const store = useAuthStore.getState()
      try {
        const { nonce, token, username, remember } = store
        let hash = nonce ?? 0

        if (!hash) {
          const initResponse = await authApi.init()
          hash = initResponse.data?.hash ? Number(initResponse.data.hash) : 0
          if (hash) store.setInit(hash)
        }

        if (!hash) {
          store.clearSessionOnly()
          navigate("/login", { replace: true })
          return
        }

        const res = await authApi.validateLogin({
          username: username || "",
          token: token || "",
          remember: remember ?? false,
          hash,
        })

        if (res.statusCode === 200) {
          const sessionData = (res as { data?: { me?: unknown } }).data?.me
          if (!sessionData || typeof sessionData !== "object") {
            store.clearSessionOnly()
            navigate("/login", { replace: true })
            return
          }
          store.login(username || "", res.token ?? token ?? "", remember ?? false, sessionData as SessionData)
        } else {
          store.clearSessionOnly()
          navigate("/login", { replace: true })
          return
        }
      } catch {
        useAuthStore.getState().clearSessionOnly()
        navigate("/login", { replace: true })
        return
      } finally {
        setIsValidating(false)
      }
    }

    runValidate()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo debe ejecutarse una vez al montar el Layout
  }, [])

  return { isValidating }
}
