import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { api } from '../../api/endpoints'
import type { Order, OrderStatus } from '../../api/types'
import { formatDateTime, formatPhone, formatXof } from '../../shared/format'
import { statusLabels } from '../../shared/labels'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Loading } from '../../shared/ui/Loading'
import { StatusBadge } from '../../shared/ui/StatusBadge'

const nextAction: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  Paid: { to: 'Preparing', label: 'Préparer' },
  Preparing: { to: 'OutForDelivery', label: 'Envoyer en livraison' },
  OutForDelivery: { to: 'Delivered', label: 'Marquer livrée' },
}

const filters: (OrderStatus | '')[] = ['', 'Pending', 'Paid', 'Preparing', 'OutForDelivery', 'Delivered', 'Cancelled']

export function AdminOrdersPage() {
  const [params, setParams] = useSearchParams()
  const status = (params.get('statut') as OrderStatus | null) ?? undefined
  const queryClient = useQueryClient()
  const orders = useQuery({ queryKey: ['admin', 'orders', status], queryFn: () => api.admin.orders(status) })

  const change = useMutation({
    mutationFn: ({ id, to }: { id: string; to: OrderStatus }) => api.admin.changeOrderStatus(id, to),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  })

  return (
    <>
      <h1>Commandes</h1>
      <div className="chips">
        {filters.map((f) => (
          <button
            key={f || 'all'}
            type="button"
            className={`chip${(status ?? '') === f ? ' is-active' : ''}`}
            onClick={() => setParams(f ? { statut: f } : {})}
          >
            {f ? statusLabels[f] : 'Toutes'}
          </button>
        ))}
      </div>

      {change.isError && <ErrorBox error={change.error} />}
      {orders.isPending && <Loading />}
      {orders.isError && <ErrorBox error={orders.error} onRetry={() => orders.refetch()} />}
      {orders.data?.length === 0 && <p className="muted">Aucune commande.</p>}

      <div className="admin-orders">
        {orders.data?.map((o) => (
          <AdminOrderCard key={o.id} order={o} busy={change.isPending} onChange={(to) => change.mutate({ id: o.id, to })} />
        ))}
      </div>
    </>
  )
}

function AdminOrderCard({ order: o, busy, onChange }: { order: Order; busy: boolean; onChange: (to: OrderStatus) => void }) {
  const action = nextAction[o.status]
  const cancellable = o.status !== 'Delivered' && o.status !== 'Cancelled'

  return (
    <article className="card admin-order">
      <header className="order-head">
        <Link to={`/commandes/${o.id}`}><strong>{o.number}</strong></Link>
        <StatusBadge status={o.status} />
      </header>
      <p className="muted">{formatDateTime(o.createdAt)} · {o.deliveryZoneName}</p>
      <p><strong>{o.customerName}</strong> · <a href={`tel:+229${o.phone}`}>{formatPhone(o.phone)}</a></p>
      <p className="muted">{o.address}</p>
      <ul className="admin-order-lines">
        {o.lines.map((l) => <li key={l.variantId}>{l.quantity} × {l.productName}</li>)}
      </ul>
      <footer className="admin-order-foot">
        <strong>{formatXof(o.totalXof)}</strong>
        <div className="btn-row">
          {cancellable && (
            <button type="button" className="btn btn-danger-ghost btn-sm" disabled={busy}
              onClick={() => { if (confirm(`Annuler la commande ${o.number} ?`)) onChange('Cancelled') }}>
              Annuler
            </button>
          )}
          {action && (
            <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => onChange(action.to)}>
              {action.label}
            </button>
          )}
        </div>
      </footer>
    </article>
  )
}
