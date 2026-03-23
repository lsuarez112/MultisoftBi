import { PanelRightClose, Save, SquarePen, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface ActionsProps {
  isEditMode: boolean;
  hasContent: boolean;
  onStartEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  onClearBoard: () => void;
}

export function Actions({
  isEditMode,
  hasContent,
  onStartEdit,
  onSave,
  onCancel,
  onClearBoard,
}: ActionsProps) {
  return (
    <div className="flex items-center gap-2">
      {isEditMode && (
        <Button
          onClick={onClearBoard}
          variant="outline"
          size="icon"
          className="rounded-bubble cursor-pointer text-muted-foreground hover:text-destructive disabled:opacity-50"
          aria-label="Limpiar tablero"
          disabled={!hasContent}
        >
          <Trash2 className="size-4" />
        </Button>
      )}

      {!isEditMode ? (
        <Button
          onClick={onStartEdit}
          variant="outline"
          size="icon"
          className="rounded-bubble cursor-pointer"
          aria-label="Editar tablero"
        >
          <SquarePen className="size-4" />
        </Button>
      ) : (
        <>
          <Button onClick={onSave} variant="default" className="rounded-bubble cursor-pointer gap-2">
            <Save className="size-4" />
            Guardar Diseño
          </Button>
          <Button onClick={onCancel} variant="outline" className="rounded-bubble cursor-pointer gap-2">
            <PanelRightClose className="size-4" />
            Cancelar
          </Button>
        </>
      )}
    </div>
  );
}
