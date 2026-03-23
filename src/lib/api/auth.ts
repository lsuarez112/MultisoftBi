import { http } from "@/lib/http"
import type { MTSResponseBase } from "@/lib/httpClient"
import type { SessionData } from "@/store/useAuthStore"

export type InitResponse = MTSResponseBase & {
  data: {
    hash: string

  }
}

export type LoginPayload = {
  username: string
  password?: string
  token?: string
  remember: boolean
  hash: number
}

export type ValidateLoginPayload = {
  token: string
  username: string
  remember: boolean
  hash: number
}

export type LoginResponse = MTSResponseBase & {
  data: {
    token?: string
    expiresIn?: number
    expiresAt?: string
    level?: number
    me?: SessionData
    [k: string]: unknown
  }
}

export const authApi = {
  init: () => http.get<InitResponse>("/auth/init"),

  login: (payload: LoginPayload) =>
    http.post<LoginResponse>("/auth/login", payload),

  validateLogin: (payload: ValidateLoginPayload) =>
    http.post<LoginResponse>("/auth/validate", payload),

  logout: () => http.post("/auth/logout"),

  me: () => http.get<LoginResponse>("/auth/me"),
}
