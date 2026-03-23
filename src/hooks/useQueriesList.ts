import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { API } from "@/lib/api"
import type {
    QueriesColumnBody,
    QueriesComponentBody,
    QueriesDataFilter,
    QueriesDataRecord,
    QueriesItem,
    QueriesKeywordBody,
    QueryReportComponent,
} from "@/lib/api/queries"
import type { ComponentBuilderFormValues } from "@/schemas/componentBuilderSchema"
import { useQueriesStore } from "@/store/useQueriesStore"

export function useQueriesList() {
    const flowRanRef = useRef(false)
    const [isLoadingQueries, setIsLoadingQueries] = useState(true)
    const setQueries = useQueriesStore((s) => s.setQueries)
    const setTables = useQueriesStore((s) => s.setTables)
    const setConfig = useQueriesStore((s) => s.setConfig)

    const refetch = useCallback(async () => {
        try {
            const res = await API.queries.init()
            setQueries(res.queries ?? [])
            setTables(res.tables ?? [])
        } catch (error) {
            console.error("[useQueriesList] Error en refetch", error)
            toast.error("Error al actualizar el listado de consultas")
        }
    }, [setQueries, setTables])

    const createReport = useCallback(
        async (item: QueriesItem) => {
            await API.queries.createReport(item)
            await refetch()
            toast.success("Consulta creada")
        },
        [refetch]
    )

    const updateReport = useCallback(
        async (reportId: string, item: QueriesItem) => {
            try {
                await API.queries.updateReport(reportId, item)
                await refetch()
                toast.success("Consulta actualizada")
            } catch (error) {
                console.error("[useQueriesList] Error al actualizar consulta", error)
                toast.error("Error al actualizar la consulta")
                throw error
            }
        },
        [refetch]
    )

    const saveReportAndRefreshConfig = useCallback(
        async (reportId: string, queryItem: QueriesItem) => {
            try {
                await API.queries.updateReport(reportId, queryItem)
                const res = await API.queries.config(reportId)
                const configs = res.configs ?? { keyWords: [], columnNames: [], components: [] }
                setConfig({
                    keyWords: configs.keyWords ?? [],
                    columnNames: configs.columnNames ?? [],
                    components: [], // anulado por ahora: no usar components que viene del backend
                })
                toast.success("Query guardada y columnas actualizadas")
            } catch (error) {
                console.error("[useQueriesList] Error al guardar y analizar", error)
                toast.error("Error al guardar o recuperar columnas")
                throw error
            }
        },
        [setConfig]
    )

    const executeReport = useCallback(async (reportId: string, filters: QueriesDataFilter[] = []): Promise<QueriesDataRecord[]> => {
        try {
            const result = await API.queries.getReportData(reportId, filters)
            return result.data?.records ?? []
        } catch (error) {
            console.error("[useQueriesList] Error al ejecutar reporte", error)
            toast.error("Error al obtener datos del reporte")
            throw error
        }
    }, [])

    /** Crear una nueva columna. POST /queries/columns. Refresca la config del reporte. */
    const createColumn = useCallback(
        async (body: QueriesColumnBody) => {
            try {
                await API.queries.createColumn(body)
                const res = await API.queries.config(body.reportId)
                const configs = res.configs ?? { keyWords: [], columnNames: [], components: [] }
                setConfig({
                    keyWords: configs.keyWords ?? [],
                    columnNames: configs.columnNames ?? [],
                    components: [], // anulado por ahora: no usar components que viene del backend
                })
                toast.success("Columna creada")
            } catch (error) {
                console.error("[useQueriesList] Error al crear columna", error)
                toast.error("Error al crear la columna")
                throw error
            }
        },
        [setConfig]
    )

    /** Actualizar una columna existente. PUT /queries/columns. Refresca la config del reporte. */
    const updateColumn = useCallback(
        async (body: QueriesColumnBody) => {
            try {
                await API.queries.updateColumn(body)
                const res = await API.queries.config(body.reportId)
                const configs = res.configs ?? { keyWords: [], columnNames: [], components: [] }
                setConfig({
                    keyWords: configs.keyWords ?? [],
                    columnNames: configs.columnNames ?? [],
                    components: [], // anulado por ahora: no usar components que viene del backend
                })
                toast.success("Columna actualizada")
            } catch (error) {
                console.error("[useQueriesList] Error al actualizar columna", error)
                toast.error("Error al actualizar la columna")
                throw error
            }
        },
        [setConfig]
    )

    /** Eliminar una columna. DELETE /queries/columns con id y name en query. Refresca la config del reporte. */
    const deleteColumn = useCallback(
        async (reportId: string, columnName: string) => {
            try {
                await API.queries.deleteColumn(reportId, columnName)
                const res = await API.queries.config(reportId)
                const configs = res.configs ?? { keyWords: [], columnNames: [], components: [] }
                setConfig({
                    keyWords: configs.keyWords ?? [],
                    columnNames: configs.columnNames ?? [],
                    components: [], // anulado por ahora: no usar components que viene del backend
                })
                toast.success("Columna eliminada")
            } catch (error) {
                console.error("[useQueriesList] Error al eliminar columna", error)
                toast.error("Error al eliminar la columna")
                throw error
            }
        },
        [setConfig]
    )

    /** Crear una nueva palabra clave. POST /queries/keywords. Refresca la config del reporte. */
    const createKeyword = useCallback(
        async (body: QueriesKeywordBody) => {
            try {

                console.log("[useQueriesList] Creating keyword:", body)
                await API.queries.createKeyword(body)
                const res = await API.queries.config(body.reportId)
                const configs = res.configs ?? { keyWords: [], columnNames: [], components: [] }
                setConfig({
                    keyWords: configs.keyWords ?? [],
                    columnNames: configs.columnNames ?? [],
                    components: [], // anulado por ahora: no usar components que viene del backend
                })
                toast.success("Palabra clave creada")
            } catch (error) {
                console.error("[useQueriesList] Error al crear palabra clave", error)
                toast.error("Error al crear la palabra clave")
                throw error
            }
        },
        [setConfig]
    )

    /** Actualizar una palabra clave existente. PUT /queries/keywords. Refresca la config del reporte. */
    const updateKeyword = useCallback(
        async (body: QueriesKeywordBody) => {
            try {
                await API.queries.updateKeyword(body)
                const res = await API.queries.config(body.reportId)
                const configs = res.configs ?? { keyWords: [], columnNames: [], components: [] }
                setConfig({
                    keyWords: configs.keyWords ?? [],
                    columnNames: configs.columnNames ?? [],
                    components: [], // anulado por ahora: no usar components que viene del backend
                })
                toast.success("Palabra clave actualizada")
            } catch (error) {
                console.error("[useQueriesList] Error al actualizar palabra clave", error)
                toast.error("Error al actualizar la palabra clave")
                throw error
            }
        },
        [setConfig]
    )

    /** Eliminar una palabra clave. DELETE /queries/keywords (reportId + palabra clave guardada en la DB). Refresca la config. */
    const deleteKeyword = useCallback(
        async (reportId: string, keyWord: string) => {
            try {
                await API.queries.deleteKeyword(reportId, keyWord)
                const res = await API.queries.config(reportId)
                const configs = res.configs ?? { keyWords: [], columnNames: [], components: [] }
                setConfig({
                    keyWords: configs.keyWords ?? [],
                    columnNames: configs.columnNames ?? [],
                    components: [], // anulado por ahora: no usar components que viene del backend
                })
                toast.success("Palabra clave eliminada")
            } catch (error) {
                console.error("[useQueriesList] Error al eliminar palabra clave", error)
                toast.error("Error al eliminar la palabra clave")
                throw error
            }
        },
        [setConfig]
    )

    useEffect(() => {
        if (flowRanRef.current) return
        flowRanRef.current = true

        const runFlow = async () => {
            setIsLoadingQueries(true)
            try {
                const res = await API.queries.init()
                setQueries(res.queries ?? [])
                setTables(res.tables ?? [])
            } catch (error) {
                console.error("[useQueriesList] Error en init", error)
                toast.error("Error al inicializar queries")
            } finally {
                setIsLoadingQueries(false)
            }
        }

        runFlow()
    }, [setQueries, setTables])

    return {
        isLoadingQueries,
        refetch,
        createReport,
        updateReport,
        saveReportAndRefreshConfig,
        executeReport,
        createColumn,
        updateColumn,
        deleteColumn,
        createKeyword,
        updateKeyword,
        deleteKeyword,
    }
}

/** Valor del select "ningún componente" para importar config. */
export const REPORT_COMPONENT_IMPORT_NONE = "__none__"

/**
 * Listado de componentes del reporte y detalle del seleccionado.
 * - Al cambiar selectedQueryId carga GET /queries/components y resetea la selección.
 * - Al cambiar importFromComponentId carga GET /queries/component e importa properties al form.
 */
export function useReportComponents(selectedQueryId: string | undefined) {
    const [reportComponents, setReportComponents] = useState<QueryReportComponent[]>([])
    const [isLoadingComponents, setIsLoadingComponents] = useState(false)
    const [importFromComponentId, setImportFromComponentId] = useState<string>(REPORT_COMPONENT_IMPORT_NONE)
    const [importedComponentProperties, setImportedComponentProperties] =
        useState<ComponentBuilderFormValues | null>(null)

    useEffect(() => {
        if (!selectedQueryId?.trim()) {
            setReportComponents([])
            setImportFromComponentId(REPORT_COMPONENT_IMPORT_NONE)
            setImportedComponentProperties(null)
            return
        }
        let cancelled = false
        setIsLoadingComponents(true)
        setReportComponents([])
        setImportFromComponentId(REPORT_COMPONENT_IMPORT_NONE)
        setImportedComponentProperties(null)
        API.queries
            .getComponents(selectedQueryId)
            .then((res) => {
                if (!cancelled) setReportComponents(res.components ?? [])
            })
            .catch((err) => {
                if (!cancelled) {
                    console.error("[useReportComponents] Error al cargar componentes del reporte", err)
                    toast.error("Error al cargar componentes del reporte")
                }
            })
            .finally(() => {
                if (!cancelled) setIsLoadingComponents(false)
            })
        return () => {
            cancelled = true
        }
    }, [selectedQueryId])

    useEffect(() => {
        if (importFromComponentId === REPORT_COMPONENT_IMPORT_NONE || !importFromComponentId.trim()) {
            setImportedComponentProperties(null)
            return
        }
        let cancelled = false
        API.queries
            .getComponent(importFromComponentId)
            .then((res) => {
                if (cancelled) return
                const props = res.properties
                if (!props) return
                // Rellenar el form: name (nombre informativo) viene en res.name; title es propiedad del widget
                setImportedComponentProperties({
                    ...props,
                    name: res.name ?? "",
                })
            })
            .catch((err) => {
                if (!cancelled) {
                    console.error("[useReportComponents] Error al cargar componente", err)
                    toast.error("Error al cargar la configuración del componente")
                    setImportedComponentProperties(null)
                }
            })
        return () => {
            cancelled = true
        }
    }, [importFromComponentId])

    const refetchReportComponents = useCallback(async () => {
        if (!selectedQueryId?.trim()) return
        try {
            const res = await API.queries.getComponents(selectedQueryId)
            setReportComponents(res.components ?? [])
        } catch (err) {
            console.error("[useReportComponents] Error al refetch componentes", err)
        }
    }, [selectedQueryId])

    const updateComponent = useCallback(async (componentId: string, body: QueriesComponentBody) => {
        try {
            await API.queries.updateComponent(componentId, body)
            toast.success("Componente actualizado correctamente")
        } catch (err) {
            console.error("[useReportComponents] Error al actualizar componente", err)
            toast.error("Error al actualizar el componente")
            throw err
        }
    }, [])

    const deleteComponent = useCallback(
        async (componentId: string) => {
            try {
                await API.queries.deleteComponent(componentId)
                setImportFromComponentId(REPORT_COMPONENT_IMPORT_NONE)
                await refetchReportComponents()
                toast.success("Componente eliminado")
            } catch (err) {
                console.error("[useReportComponents] Error al eliminar componente", err)
                toast.error("Error al eliminar el componente")
                throw err
            }
        },
        [refetchReportComponents, setImportFromComponentId]
    )

    const createComponent = useCallback(
        async (body: QueriesComponentBody) => {
            try {
                console.log("[useReportComponents] Creating component:", body)
                await API.queries.createComponent(body)
                toast.success("Componente guardado correctamente")
            } catch (err) {
                console.error("[useReportComponents] Error al guardar componente", err)
                toast.error("Error al guardar el componente")
                throw err
            }
        },
        []
    )

    return {
        reportComponents,
        isLoadingComponents,
        importFromComponentId,
        setImportFromComponentId,
        importedComponentProperties,
        refetchReportComponents,
        updateComponent,
        deleteComponent,
        createComponent,
    }
}

/** Obtiene la configuración (columnas y filtros) del reporte seleccionado y la guarda en el store. */
export function useQueriesConfig(selectedQueryId: string | undefined) {
    const [isLoadingConfig, setIsLoadingConfig] = useState(false)
    const setConfig = useQueriesStore((s) => s.setConfig)

    useEffect(() => {
        if (!selectedQueryId?.trim()) {
            setConfig(null)
            return
        }

        let cancelled = false
        setIsLoadingConfig(true)

        const runFlow = async () => {
            try {
                const res = await API.queries.config(selectedQueryId)
                if (cancelled) return
                const configs = res.configs ?? { keyWords: [], columnNames: [], components: [] }
                setConfig({
                    keyWords: configs.keyWords ?? [],
                    columnNames: configs.columnNames ?? [],
                    components: [], // anulado por ahora: no usar components que viene del backend
                })
                console.log("[useQueriesConfig] respuesta:", res)
            } catch (error) {
                if (cancelled) return
                console.error("[useQueriesConfig] Error al obtener config", error)
                toast.error("Error al obtener configuración del reporte")
                setConfig(null)
            } finally {
                if (!cancelled) setIsLoadingConfig(false)
            }
        }

        runFlow()
        return () => {
            cancelled = true
        }
    }, [selectedQueryId, setConfig])

    return { isLoadingConfig }
}