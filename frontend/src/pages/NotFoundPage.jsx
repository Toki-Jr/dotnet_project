import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'

export default function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 text-center px-4">
      <p className="text-6xl font-bold text-muted-foreground/30">404</p>
      <h1 className="text-xl font-semibold">Page introuvable</h1>
      <p className="text-sm text-muted-foreground">Cette page n'existe pas ou vous n'avez pas les droits pour y accéder.</p>
      <Button onClick={() => navigate('/dashboard')}>Retour au tableau de bord</Button>
    </div>
  )
}