import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface DiscardDesignDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function DiscardDesignDialog({
  open,
  onOpenChange,
  onConfirm,
}: DiscardDesignDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-bubble">
        <AlertDialogHeader>
          <AlertDialogTitle>¿Descartar cambios?</AlertDialogTitle>
          <AlertDialogDescription>
            Si cancelas, no se guardará el diseño del tablero. Los cambios realizados se perderán. ¿Continuar?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-bubble cursor-pointer">Mantener editando</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="rounded-bubble bg-destructive text-destructive-foreground hover:bg-destructive/90 cursor-pointer"
          >
            No guardar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
