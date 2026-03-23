import { MOCK_DASHBOARD_RESPONSE } from '@/data/mockDashboard'

export const getDashboardById = async (_id: string) => {
  // Simulación de latencia de red (800ms)
  await new Promise((resolve) => setTimeout(resolve, 800))

  // En producción sería algo como:
  // const { data } = await http.get(`/api/dashboard/${_id}`)
  // return data

  // Por ahora devolvemos un mock local
  return MOCK_DASHBOARD_RESPONSE
}

/** Simula el guardado: imprime en consola el JSON que se enviaría al backend. */
export const saveDashboard = async (
  dashboardId: string,
  payload: { grid: unknown[]; hierarchy: Record<string, string[]> }
) => {
  await new Promise((resolve) => setTimeout(resolve, 400))
  console.log('[Dashboard API] Guardando dashboard:', dashboardId, '\nPayload (JSON):', JSON.stringify(payload, null, 2))
  // En producción: await http.put(`/api/dashboard/${dashboardId}`, payload)
}

