import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { API } from '@/lib/api'

/** Datos de sesión que devuelve validateLogin / login; disponible en todas las páginas */
export interface SessionData {
  displayName: string
  userNumber: number
  isBackdoor: boolean
  [key: string]: unknown
}

interface AuthState {
  username: string | null
  token: string | null
  remember: boolean
  isAuthenticated: boolean
  nonce: number | null
  /** Información que retorna validateLogin/login; disponible en todas las páginas */
  sessionData: SessionData | null

  setInit: (nonce: number) => void
  login: (username: string, token: string | undefined, remember: boolean, sessionData?: SessionData | null) => void
  /** Cierra sesión en el servidor y redirige a /login */
  logout: () => Promise<void>
  /** Solo limpia estado local (p. ej. sesión inválida); no llama al servidor ni redirige */
  clearSessionOnly: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      username: null,
      token: null,
      remember: false,
      isAuthenticated: false,
      nonce: null,
      sessionData: null,

      setInit: (nonce) => set({ nonce }),

      login: (username, token, remember, sessionData = null) => set({
        username,
        token: token || null,
        remember,
        isAuthenticated: true,
        sessionData: sessionData ?? null,
      }),

      logout: async () => {
        try {
          await API.auth.logout()
        } catch (error) {
          console.error('Error al cerrar sesión en el servidor', error)
        } finally {
          set({
            username: null,
            token: null,
            remember: false,
            isAuthenticated: false,
            nonce: null,
            sessionData: null,
          })
          window.location.href = '/login'
        }
      },

      clearSessionOnly: () => set({
        token: null,
        isAuthenticated: false,
        sessionData: null,
      }),
    }),
    {
      name: 'auth-storage',
      // Credenciales (username, token) solo si recordarme = true; sessionData e isAuthenticated siempre
      partialize: (state) =>
        state.remember
          ? {
              username: state.username,
              token: state.token,
              remember: state.remember,
              isAuthenticated: state.isAuthenticated,
              sessionData: state.sessionData,
            }
          : {
              remember: false,
              isAuthenticated: state.isAuthenticated,
              sessionData: state.sessionData,
            },
    }
  )
)