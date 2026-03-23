/**
 * Servicios de API agrupados por dominio.
 * Cada módulo expone las llamadas a los endpoints de su ámbito.
 */
import { authApi } from "./auth"
import { dashboardsApi } from "./my-dashboards"
import { queriesApi } from "./queries"

export const API = {
  auth: authApi,
  dashboards: dashboardsApi,
  queries: queriesApi,
}
