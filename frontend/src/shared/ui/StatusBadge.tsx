import type { OrderStatus } from '../../api/types'
import { statusLabels } from '../labels'

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{statusLabels[status]}</span>
}
