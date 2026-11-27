import { Link } from 'react-router'
import { EmptyState } from '../shared/ui/EmptyState'

export function NotFoundPage() {
  return (
    <EmptyState emoji="🧭" title="Page introuvable">
      <Link to="/" className="btn btn-primary">Retour à l'accueil</Link>
    </EmptyState>
  )
}
