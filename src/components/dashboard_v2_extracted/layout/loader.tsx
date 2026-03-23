import { Loader2 } from 'lucide-react';

export function Loader() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-sm text-muted-foreground p-8">
      <Loader2 className="size-8 animate-spin text-primary opacity-80" />
      <p className="font-medium animate-pulse">Cargando dashboard...</p>
    </div>
  );
}
