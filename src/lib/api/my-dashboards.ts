import { http } from "@/lib/http"
import type { MTSResponseBase } from "@/lib/httpClient"

export const dashboardsApi = {
    /**
     * Lista de dashboards (favoritos y otros).
     * @param userId - Número de usuario (p. ej. sessionData.userNumber) para el parámetro user_id
     */
    list: (userId?: number) => {
        const params = new URLSearchParams({
            filter: "all",
            full_data: "true",
        })
        if (userId != null) {
            params.set("user_id", String(userId))
        }
        return http.get<DashboardListResponse>(`/dashboard/list?${params.toString()}`)
    },

    /**
     * Búsqueda de dashboards con paginación.
     * @param lookingFor - Texto del input de búsqueda
     * @param pageNumber - Página (1-based)
     * @param pageSize - Tamaño de página (default 10)
     */
    search: (
        lookingFor: string,
        pageNumber: number = 1,
        pageSize: number = 10
    ) => {
        const params = new URLSearchParams({
            lookingFor,
            page_size: String(pageSize),
            page_number: String(pageNumber),
        })
        return http.get<DashboardListResponse>(`/dashboard/search?${params.toString()}`)
    },

    /**
     * Marca o desmarca un dashboard como favorito.
     * POST con body { id: string, isFavorite: boolean }.
     */
    favorite: (dashboardId: string, isFavorite: boolean) =>
        http.post<MTSResponseBase>("/dashboard/favorite", { id: dashboardId, isFavorite }),

    /**
     * Listado de usuarios asignables para un dashboard.
     * GET /dashboards/assignees?dashboard_id=...
     */
    assignees: (dashboardId: string) => {
        const params = new URLSearchParams({ dashboard_id: dashboardId })
        return http.get<DashboardAssigneesResponse>(
            `/dashboard/assignees?${params.toString()}`
        )
    },

    /**
     * Confirmar asignación: envía el id del tablero y los numberId de los usuarios tildados.
     * POST /dashboard/assignments
     */
    assignments: (dashboardId: string, userNumbers: number[]) =>
        http.post<MTSResponseBase>("/dashboard/assignments", {
            id: dashboardId,
            userNumbers,
        }),
}

export type DashboardListResponse = MTSResponseBase & {
    dashboards: DashboardInfoItem[]
}

/** Información de creación/asignación y última actualización del dashboard */
export type DashboardItemInfo = {
    userCreateNumber: number
    userCreate: string
    assignDate: string
    assignTime: string
    badges: string[]
    lastUserUpdateNumber: number
    lastUserUpdate: string
    lastUpdateDate: string
    lastUpdateTime: string
}

/** Estructura de configs aún no definida; se deja como objeto genérico */
export type DashboardConfigs = Record<string, unknown>

export type DashboardInfoItem = {
    id: string
    name: string
    desc: string
    favorite: boolean
    openAtStart: boolean
    observations: string
    info: DashboardItemInfo
    configs: DashboardConfigs
    usersCount: number
}

/** Tipo de ítem para las tarjetas de dashboard (coincide con DashboardCardData) */
export type DashboardListItem = {
    id: string
    titulo: string
    descripcion?: string
    modificado?: string
    updatedAt?: string
    status: "published" | "draft" | "archived"
    isFavorite: boolean
}

/** Mapea DashboardInfoItem a DashboardListItem para las cards */
export function toCardItem(item: DashboardInfoItem): DashboardListItem {
    const { info } = item
    const modificado =
        info?.lastUserUpdate || info?.lastUpdateDate
            ? `Actualizado por: ${info.lastUserUpdate ?? ""} - ${[info?.lastUpdateDate, info?.lastUpdateTime].filter(Boolean).join(" ")}`.trim()
            : undefined
    return {
        id: item.id,
        titulo: item.name,
        descripcion: item.desc || undefined,
        modificado,
        updatedAt: info?.lastUpdateDate ? `${info.lastUpdateDate} ${info.lastUpdateTime ?? ""}`.trim() : undefined,
        status: "published",
        isFavorite: item.favorite,
    }
}

/** Respuesta del listado de assignees (usuarios asignables) */
export type DashboardAssigneesResponse = MTSResponseBase & {
    users?: AssigneeItem[]
}

export type AssigneeItem = {
    numberId: number
    lastName: string
    firstName: string
    displayName: string
    isAssignee: boolean
}