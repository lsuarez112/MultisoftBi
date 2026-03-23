import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'

interface UsersDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Lista de usuarios (por ahora datos de ejemplo; luego conectar con API) */
const MOCK_USERS = [
  { id: '1', name: 'Ana García', email: 'ana@example.com' },
  { id: '2', name: 'Luis Pérez', email: 'luis@example.com' },
  { id: '3', name: 'María López', email: 'maria@example.com' },
]

export function UsersDialog({ open, onOpenChange }: UsersDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-bubble sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Usuarios</DialogTitle>
          <DialogDescription>
            Lista de usuarios disponibles en el sistema.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[320px] rounded-bubble border p-2">
          <ul className="space-y-2">
            {MOCK_USERS.map((user) => (
              <li
                key={user.id}
                className="flex items-center justify-between rounded-bubble border bg-muted/30 px-3 py-2 text-sm"
              >
                <span className="font-medium">{user.name}</span>
                <span className="text-muted-foreground">{user.email}</span>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
