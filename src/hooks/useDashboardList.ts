import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { API } from "@/lib/api"
import { useDashboardsStore } from "@/store/useMyDashboardsStore"
import { useAuthStore } from "@/store/useAuthStore"
import type { DashboardInfoItem } from "@/lib/api/my-dashboards"

const MIN_SEARCH_LENGTH = 3
const SEARCH_PAGE_SIZE = 10

export function useDashboardList() {
    const flowRanRef = useRef(false)
    const [isLoadingDashboards, setIsLoadingDashboards] = useState(true)
    const setDashboards = useDashboardsStore((s) => s.setDashboards)

    const [searchResults, setSearchResults] = useState<DashboardInfoItem[]>([])
    const [hasMoreSearchResults, setHasMoreSearchResults] = useState(false)
    const [isSearching, setIsSearching] = useState(false)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const searchPageNumberRef = useRef(1)
    const currentSearchQueryRef = useRef("")

    useEffect(() => {
        if (flowRanRef.current) return
        flowRanRef.current = true

        const runFlow = async () => {
            try {
                const userId = useAuthStore.getState().sessionData?.userNumber
                const res = await API.dashboards.list(userId)
                setDashboards(res.dashboards ?? [])
            } catch (err) {
                console.error("[useDashboardList] Error en flujo:", err)
                toast.error("Error al conectar con el servidor")
            } finally {
                setIsLoadingDashboards(false)
            }
        }

        runFlow()
    }, [setDashboards])

    const searchDashboards = useCallback(async (lookingFor: string) => {
        const trimmed = lookingFor.trim()
        if (trimmed.length <= MIN_SEARCH_LENGTH) {
            setSearchResults([])
            setHasMoreSearchResults(false)
            return
        }
        currentSearchQueryRef.current = trimmed
        searchPageNumberRef.current = 1
        setIsSearching(true)
        try {
            const res = await API.dashboards.search(
                trimmed,
                1,
                SEARCH_PAGE_SIZE
            )
            console.log("[Modal Asignar] Resultado búsqueda:", res)
            const items = res.dashboards ?? []
            setSearchResults(items)
            setHasMoreSearchResults(items.length >= SEARCH_PAGE_SIZE)
        } catch (err) {
            console.error("[useDashboardList] Search error:", err)
            toast.error("Error al buscar dashboards")
            setSearchResults([])
            setHasMoreSearchResults(false)
        } finally {
            setIsSearching(false)
        }
    }, [])

    const clearSearchResults = useCallback(() => {
        setSearchResults([])
        setHasMoreSearchResults(false)
        searchPageNumberRef.current = 1
        currentSearchQueryRef.current = ""
    }, [])

    const loadMoreSearch = useCallback(async () => {
        const query = currentSearchQueryRef.current.trim()
        if (query.length <= MIN_SEARCH_LENGTH) return
        const nextPage = searchPageNumberRef.current + 1
        searchPageNumberRef.current = nextPage
        setIsLoadingMore(true)
        try {
            const res = await API.dashboards.search(
                query,
                nextPage,
                SEARCH_PAGE_SIZE
            )
            const newItems = res.dashboards ?? []
            setSearchResults((prev) => [...prev, ...newItems])
            setHasMoreSearchResults(newItems.length >= SEARCH_PAGE_SIZE)
        } catch (err) {
            console.error("[useDashboardList] Load more error:", err)
            toast.error("Error al cargar más resultados")
            searchPageNumberRef.current = nextPage - 1
        } finally {
            setIsLoadingMore(false)
        }
    }, [])

    return {
        isLoadingDashboards,
        searchDashboards,
        searchResults,
        hasMoreSearchResults,
        isSearching,
        isLoadingMore,
        loadMoreSearch,
        clearSearchResults,
    }
}