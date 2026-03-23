"use client"

import * as React from "react"
import type {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
} from "@tanstack/react-table"
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowUpDown, ChevronDown, ChevronLeft, ChevronRight, Columns, Search, Table2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyContent,
} from "@/components/ui/empty"

import type { TableWidgetConfig, WidgetData } from "../widgetTypes"

export type { TableWidgetConfig }

export interface TableWidgetProps {
  /** Datos del reporte (mismo formato para todos los widgets). */
  data?: WidgetData
  /** Config del componente: título, descripción, columnas a mostrar. */
  config?: TableWidgetConfig
}

export function TableWidget({ data = [], config }: TableWidgetProps) {
  // 1. Validaciones
  const hasData = Boolean(data?.length)
  // Leemos directamente del array columns configurado en el form
  const displayColumnsKeys = config?.columns || []
  const hasColumns = displayColumnsKeys.length > 0

  if (!hasData || !hasColumns) {
    const missing: string[] = []
    if (!hasData) missing.push("origen de datos")
    if (!hasColumns) missing.push("columnas a visualizar")

    return (
      <Card className="flex h-full w-full min-h-[300px] border-dashed overflow-hidden">
        <Empty className="h-full min-h-[280px] w-full border-0 border-border border-dashed rounded-none">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Table2 className="size-6" />
            </EmptyMedia>
            <EmptyTitle>No se puede mostrar la tabla</EmptyTitle>
            <EmptyDescription>Falta: {missing.join(", ")}.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="max-w-sm text-left">
            <ul className="list-inside list-disc text-muted-foreground text-xs space-y-1">
              {!hasData && (
                <li>Falta origen de datos.</li>
              )}
              {!hasColumns && (
                <li>Faltan las columnas a visualizar en la tabla.</li>
              )}
            </ul>
          </EmptyContent>
        </Empty>
      </Card>
    )
  }

  const cfg = config as TableWidgetConfig
  const columnLabels = cfg.columnLabels ?? {}

  // 2. Generación dinámica de las columnas (Memoizado para performance de TanStack)
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const columns = React.useMemo<ColumnDef<Record<string, any>>[]>(() => {
    const dynamicCols: ColumnDef<Record<string, any>>[] = displayColumnsKeys.map((colName) => {
      const headerLabel = columnLabels[colName] ?? colName
      const displayLabel = headerLabel.charAt(0).toUpperCase() + headerLabel.slice(1)
      return {
        accessorKey: colName,
        header: ({ column }) => (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="-ml-4 hover:bg-muted/50"
          >
            {displayLabel}
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }) => <div>{row.getValue(colName)}</div>,
      }
    })
    return [...dynamicCols]
  }, [displayColumnsKeys.join(","), columnLabels])

  // 3. Estados de la Tabla
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [sorting, setSorting] = React.useState<SortingState>([])
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [rowSelection, setRowSelection] = React.useState({})
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [globalFilter, setGlobalFilter] = React.useState("")
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [pageSize, setPageSize] = React.useState(10)
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [pageIndex, setPageIndex] = React.useState(0)

  // 4. Instancia de TanStack Table
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    globalFilterFn: "includesString",
    onGlobalFilterChange: setGlobalFilter,
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter,
      pagination: {
        pageIndex,
        pageSize,
      },
    },
    onPaginationChange: (updater) => {
      if (typeof updater === "function") {
        const currentPagination = { pageIndex, pageSize }
        const newPagination = updater(currentPagination)
        setPageIndex(newPagination.pageIndex)
        if (newPagination.pageSize !== pageSize) {
          setPageSize(newPagination.pageSize)
        }
      } else {
        setPageIndex(updater.pageIndex ?? 0)
        if (updater.pageSize !== undefined) {
          setPageSize(updater.pageSize)
        }
      }
    },
  })

  return (
    <Card className="w-full min-w-0 h-full min-h-0 flex flex-col">
      <CardHeader className="shrink-0">
        {cfg.title && <CardTitle>{cfg.title}</CardTitle>}
        {cfg.description && <CardDescription>{cfg.description}</CardDescription>}
      </CardHeader>

      <CardContent className="flex-1 min-h-0 flex flex-col p-6 pt-0">
        {/* Barra de Herramientas (Filtro y Visibilidad) */}
        <div className="flex shrink-0 items-center gap-2 pb-4">
          <div className="relative flex-1 md:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Buscar en tabla..."
              value={globalFilter ?? ""}
              onChange={(event) => setGlobalFilter(event.target.value)}
              className="pl-9 rounded-bubble"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="rounded-bubble md:ml-auto">
                <Columns className="h-4 w-4 md:hidden" />
                <span className="hidden md:inline">Columnas</span>
                <ChevronDown className="ml-2 h-4 w-4 hidden md:inline" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) => column.toggleVisibility(!!value)}
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  )
                })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Tabla Principal: scroll horizontal y vertical cuando no cabe */}
        <div className="rounded-bubble border flex-1 min-h-0 overflow-auto">
          <Table className="min-w-max">
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No hay resultados para tu búsqueda.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Paginación */}
        <div className="flex shrink-0 flex-col gap-3 pt-4 md:flex-row md:items-center md:justify-between md:space-x-2">
          <div className="text-muted-foreground text-sm w-full md:flex-1">
            {table.getFilteredRowModel().rows.length} fila(s).
          </div>
          <div className="flex flex-col gap-3 w-full md:flex-row md:items-center md:space-x-2 md:w-auto">
            <div className="flex items-center justify-between w-full md:w-auto md:space-x-2">
              <span className="text-sm text-muted-foreground">Filas por página:</span>
              <Select
                value={`${pageSize}`}
                onValueChange={(value) => {
                  const newPageSize = Number(value)
                  setPageSize(newPageSize)
                  table.setPageSize(newPageSize)
                  table.setPageIndex(0)
                }}
              >
                <SelectTrigger className="h-8 w-[70px] rounded-bubble">
                  <SelectValue placeholder={pageSize} />
                </SelectTrigger>
                <SelectContent side="top">
                  {[5, 10, 20, 30, 50].map((size) => (
                    <SelectItem key={size} value={`${size}`}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="text-sm text-muted-foreground text-center md:text-left w-full md:w-auto">
              Página {table.getState().pagination.pageIndex + 1} de{" "}
              {table.getPageCount()}
            </div>
            <div className="flex space-x-2 w-full md:w-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="flex-1 md:flex-initial rounded-bubble"
              >
                <ChevronLeft className="h-4 w-4 md:hidden" />
                <span className="hidden md:inline">Anterior</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="flex-1 md:flex-initial rounded-bubble"
              >
                <ChevronRight className="h-4 w-4 md:hidden" />
                <span className="hidden md:inline">Siguiente</span>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}