import { ClearBoardDialog } from '@/components/dashboard/dialogs/ClearBoardDialog'
import { DiscardDesignDialog } from '@/components/dashboard/dialogs/DiscardDesignDialog'

export interface ModalsProps {
  cancelDialogOpen: boolean
  setCancelDialogOpen: (open: boolean) => void
  clearBoardDialogOpen: boolean
  setClearBoardDialogOpen: (open: boolean) => void
  onDiscardConfirm: () => void
  onClearBoardConfirm: () => void
}

export function Modals({
  cancelDialogOpen,
  setCancelDialogOpen,
  clearBoardDialogOpen,
  setClearBoardDialogOpen,
  onDiscardConfirm,
  onClearBoardConfirm,
}: ModalsProps) {
  return (
    <>
      <DiscardDesignDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        onConfirm={onDiscardConfirm}
      />

      <ClearBoardDialog
        open={clearBoardDialogOpen}
        onOpenChange={setClearBoardDialogOpen}
        onConfirm={onClearBoardConfirm}
      />
    </>
  )
}
