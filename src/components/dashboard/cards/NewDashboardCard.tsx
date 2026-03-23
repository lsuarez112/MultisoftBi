import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Card } from '@/components/ui/card'

export function NewDashboardCard() {
  const navigate = useNavigate()
  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={() => navigate('/dashboard')}
      onKeyDown={(e) => e.key === 'Enter' && navigate('/dashboard')}
      className="flex h-full min-h-[200px] cursor-pointer items-center justify-center rounded-bubble border-muted bg-muted/80 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label="Crear dashboard nuevo"
    >
      <Plus className="size-10 text-muted-foreground" />
    </Card>
  )
}
