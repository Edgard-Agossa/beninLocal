import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { api } from '../../api/endpoints'
import { formatDateTime, formatPhone, formatXof } from '../../shared/format'
import { unitShortLabels } from '../../shared/labels'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Loading } from '../../shared/ui/Loading'
import { StatusBadge } from '../../shared/ui/StatusBadge'
import { OrderTimeline } from './OrderTimeline'

export function OrderPage() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const order = useQuery({ queryKey: ['orders', id], queryFn: () => api.orders.get(id) })

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['orders'] })

  // Le prestataire de paiement renvoie une URL : on y envoie le client.
  const pay = useMutation({
    mutationFn: () => api.orders.pay(id),
    onSuccess: ({ paymentUrl }) => {
      if (paymentUrl.startsWith('/')) {
        refresh()
        navigate(paymentUrl, { replace: true })
      } else {
        window.location.assign(paymentUrl)
      }
    },
  })
  const cancel = useMutation({ mutationFn: () => api.orders.cancel(id), onSuccess: refresh })

  if (order.isPending) return <Loading />
  if (order.isError) return <div className="page"><ErrorBox error={order.error} /></div>

  const o = order.data
  const justPaid = params.get('paiement') === 'ok'
  const canCancel = o.status === 'Pending' || o.status === 'Paid'

  return (
    <div className="page page-narrow">
      <nav className="breadcrumb"><Link to="/mes-commandes">Mes commandes</Link></nav>
      <div className="order-head">
        <h1>Commande {o.number}</h1>
        <StatusBadge status={o.status} />
      </div>
      <p className="muted">Passée le {formatDateTime(o.createdAt)}</p>

      {justPaid && o.status === 'Paid' && <div className="alert alert-success">🎉 Paiement reçu, merci ! On prépare ta commande.</div>}

      <OrderTimeline status={o.status} />

      {o.status === 'Pending' && (
        <div className="card pay-box">
          <p>Montant à payer : <strong>{formatXof(o.totalXof)}</strong></p>
          <button type="button" className="btn btn-primary btn-lg btn-block" disabled={pay.isPending} onClick={() => pay.mutate()}>
            {pay.isPending ? 'Redirection…' : '📱 Payer avec Mobile Money'}
          </button>
          <p className="muted">MTN MoMo ou Moov Money. Sans paiement, la commande est annulée au bout de 30 minutes.</p>
          {pay.isError && <ErrorBox error={pay.error} />}
        </div>
      )}

      <section className="card">
        <h2>Articles</h2>
        <ul className="summary-lines">
          {o.lines.map((l) => (
            <li key={l.variantId}>
              <span>{l.quantity} × {l.productName} <span className="muted">({unitShortLabels[l.unit]})</span></span>
              <span>{formatXof(l.lineTotalXof)}</span>
            </li>
          ))}
        </ul>
        <div className="summary-row"><span>Sous-total</span><span>{formatXof(o.subtotalXof)}</span></div>
        <div className="summary-row"><span>Livraison ({o.deliveryZoneName})</span><span>{formatXof(o.deliveryFeeXof)}</span></div>
        <div className="summary-row summary-total"><span>Total</span><strong>{formatXof(o.totalXof)}</strong></div>
      </section>

      <section className="card">
        <h2>Livraison</h2>
        <p><strong>{o.customerName}</strong> · {formatPhone(o.phone)}</p>
        <p>{o.address}, {o.deliveryZoneName}</p>
      </section>

      {canCancel && (
        <button
          type="button"
          className="btn btn-danger-ghost"
          disabled={cancel.isPending}
          onClick={() => { if (confirm('Annuler cette commande ?')) cancel.mutate() }}
        >
          Annuler la commande
        </button>
      )}
      {cancel.isError && <ErrorBox error={cancel.error} />}
    </div>
  )
}
