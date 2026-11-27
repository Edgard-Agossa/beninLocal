import type { OrderStatus } from '../../api/types'
import { orderSteps, statusLabels } from '../../shared/labels'

export function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === 'Cancelled') return <div className="alert alert-error">Cette commande a été annulée.</div>

  const current = orderSteps.indexOf(status)
  return (
    <ol className="timeline">
      {orderSteps.map((step, index) => (
        <li key={step} className={index < current ? 'is-done' : index === current ? 'is-current' : ''}>
          <span className="timeline-dot" aria-hidden />
          {statusLabels[step]}
        </li>
      ))}
    </ol>
  )
}
