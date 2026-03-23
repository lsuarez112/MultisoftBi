import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Grid3X3, Save } from 'lucide-react'
import type { QueriesItem } from '@/lib/api/queries'

export type ReportModalAction = 'add' | 'edit' | 'delete'

const DELETE_MESSAGE = 'Permite eliminar el reporte seleccionado.'

function formatUltActualizacion(report: QueriesItem): string {
  if (report.lastUpdateDate && report.lastUpdateTime) {
    return `${report.lastUpdateDate} ${report.lastUpdateTime}`.trim()
  }
  if (report.lastUpdateDate) return report.lastUpdateDate
  return '—'
}

type ReportModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  action: ReportModalAction
  report?: QueriesItem | null
}

export function ReportModal({ open, onOpenChange, action, report = null }: ReportModalProps) {
  const isForm = action === 'add' || action === 'edit'

  const [idReporte, setIdReporte] = useState('')
  const [nombre, setNombre] = useState('')
  const [sqlQuery, setSqlQuery] = useState('')
  const [baseColumna, setBaseColumna] = useState('')
  const [queryColumna, setQueryColumna] = useState('')

  useEffect(() => {
    if (!open) return
    if (action === 'edit' && report) {
      setIdReporte(report.id)
      setNombre(report.name)
      setSqlQuery(report.sqlQuery ?? '')
      setBaseColumna(report.baseColumn ?? '')
      setQueryColumna(report.sqlQueryColumn ?? '')
    } else {
      setIdReporte('')
      setNombre('')
      setSqlQuery('')
      setBaseColumna('')
      setQueryColumna('')
    }
  }, [open, action, report])

  const ultActualizacion = report ? formatUltActualizacion(report) : '—'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        {isForm ? (
          <>
            <DialogHeader>
              <DialogTitle>
                {action === 'add' ? 'Agregar' : 'Editar'} consulta dinámica
              </DialogTitle>
              <DialogDescription>
                {action === 'add'
                  ? 'Crear un nuevo reporte (consulta dinámica).'
                  : 'Modificar el reporte seleccionado.'}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              {/* ID Reporte + Ult. Actualización en la misma fila */}
              <div className="grid grid-cols-1 gap-2 sm:flex sm:items-center sm:gap-4">
                <div className="flex flex-1 items-center gap-2">
                  <Label htmlFor="reporte-id" className="w-24 shrink-0 text-right sm:w-28">
                    ID Reporte:
                  </Label>
                  <Input
                    id="reporte-id"
                    value={idReporte}
                    onChange={(e) => setIdReporte(e.target.value)}
                    placeholder=""
                    className="flex-1"
                  />
                </div>
                <span className="text-muted-foreground text-xs shrink-0 sm:text-sm">
                  Ult.Actualización: {ultActualizacion}
                </span>
              </div>
              {/* Nombre */}
              <div className="flex items-center gap-2">
                <Label htmlFor="reporte-nombre" className="w-24 shrink-0 text-right sm:w-28">
                  Nombre:
                </Label>
                <Input
                  id="reporte-nombre"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder=""
                  className="flex-1"
                />
              </div>
              {/* SQL Query + botón Editor */}
              <div className="flex items-start gap-2">
                <Label htmlFor="reporte-sql" className="w-24 shrink-0 pt-2 text-right sm:w-28">
                  SQL Query:
                </Label>
                <div className="flex flex-1 flex-col gap-2">
                  <div className="flex gap-2">
                    <Button type="button" variant="secondary" size="sm" className="shrink-0 rounded-bubble">
                      <Grid3X3 className="h-4 w-4 mr-1" />
                      Editor
                    </Button>
                  </div>
                  <Textarea
                    id="reporte-sql"
                    value={sqlQuery}
                    onChange={(e) => setSqlQuery(e.target.value)}
                    placeholder=""
                    className="min-h-[100px] resize-y font-mono text-sm"
                    rows={4}
                  />
                </div>
              </div>
              {/* Base Columna */}
              <div className="flex items-start gap-2">
                <Label htmlFor="reporte-base-columna" className="w-24 shrink-0 pt-2 text-right sm:w-28">
                  Base Columna:
                </Label>
                <Textarea
                  id="reporte-base-columna"
                  value={baseColumna}
                  onChange={(e) => setBaseColumna(e.target.value)}
                  placeholder=""
                  className="min-h-[80px] flex-1 resize-y font-mono text-sm"
                  rows={3}
                />
              </div>
              {/* Query Columna + botón Editor */}
              <div className="flex items-start gap-2">
                <Label htmlFor="reporte-query-columna" className="w-24 shrink-0 pt-2 text-right sm:w-28">
                  Query Columna:
                </Label>
                <div className="flex flex-1 flex-col gap-2">
                  <div className="flex gap-2">
                    <Button type="button" variant="secondary" size="sm" className="shrink-0 rounded-bubble">
                      <Grid3X3 className="h-4 w-4 mr-1" />
                      Editor
                    </Button>
                  </div>
                  <Textarea
                    id="reporte-query-columna"
                    value={queryColumna}
                    onChange={(e) => setQueryColumna(e.target.value)}
                    placeholder=""
                    className="min-h-[100px] resize-y font-mono text-sm"
                    rows={4}
                  />
                </div>
              </div>
            </div>
            <DialogFooter className="gap-2 sm:gap-0">
              <Button type="button" variant="outline" className="cursor-pointer rounded-bubble" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="button" className="cursor-pointer rounded-bubble">
                <Save className="h-4 w-4 mr-2" />
                Guardar
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Eliminar reporte</DialogTitle>
              <DialogDescription>{DELETE_MESSAGE}</DialogDescription>
            </DialogHeader>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
