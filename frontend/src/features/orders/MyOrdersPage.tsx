import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { api } from '../../api/endpoints'
import { formatDateTime, formatXof } from '../../shared/format'
import { EmptyState } from '../../shared/ui/EmptyState'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Loading } from '../../shared/ui/Loading'
import { StatusBadge } from '../../shared/ui/StatusBadge'

export function MyOrdersPage() {
  const orders = useQuery({ queryKey: ['orders', 'me'], queryFn: api.orders.mine })

  if (orders.isPending) return <Loading />
  if (orders.isError) return <div className="page"><ErrorBox error={orders.error} onRetry={() => orders.refetch()} /></div>
  if (orders.data.length === 0) {
    return (
      <EmptyState emoji="📦" title="Aucune commande pour l'instant">
        <Link to="/produits" className="btn btn-primary">Commencer mes achats</Link>
      </EmptyState>
    )
  }

  return (
    <div className="page page-narrow">
      <h1>Mes commandes</h1>
      <ul className="order-list">
        {orders.data.map((o) => (
          <li key={o.id}>
            <Link to={`/commandes/${o.id}`} className="card order-row">
              <div>
                <strong>{o.number}</strong>
                <span className="muted"> · {formatDateTime(o.createdAt)}</span>
                <p className="muted">{o.lines.map((l) => l.productName).join(', ')}</p>
              </div>
              <div className="order-row-end">
                <StatusBadge status={o.status} />
                <strong>{formatXof(o.totalXof)}</strong>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
