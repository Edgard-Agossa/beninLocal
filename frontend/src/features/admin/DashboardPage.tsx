import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { api } from '../../api/endpoints'
import { formatXof } from '../../shared/format'
import { unitShortLabels } from '../../shared/labels'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Loading } from '../../shared/ui/Loading'

export function DashboardPage() {
  const stats = useQuery({ queryKey: ['admin', 'dashboard'], queryFn: api.admin.dashboard })

  if (stats.isPending) return <Loading />
  if (stats.isError) return <ErrorBox error={stats.error} onRetry={() => stats.refetch()} />

  const s = stats.data
  return (
    <>
      <h1>Tableau de bord</h1>
      <div className="stat-grid">
        <div className="card stat"><span className="stat-label">Commandes du jour</span><span className="stat-value">{s.ordersToday}</span></div>
        <div className="card stat"><span className="stat-label">Encaissé aujourd'hui</span><span className="stat-value">{formatXof(s.revenueTodayXof)}</span></div>
        <Link to="/admin/commandes?statut=Paid" className="card stat">
          <span className="stat-label">À préparer ou en cours</span><span className="stat-value">{s.pendingOrders}</span>
        </Link>
      </div>

      <section className="card">
        <h2>⚠️ Stocks faibles (5 ou moins)</h2>
        {s.lowStockVariants.length === 0 ? <p className="muted">Rien à signaler.</p> : (
          <table className="table">
            <thead><tr><th>Produit</th><th>Format</th><th>Stock</th></tr></thead>
            <tbody>
              {s.lowStockVariants.map((v) => (
                <tr key={`${v.productName}-${v.unit}`}>
                  <td>{v.productName}</td>
                  <td>{unitShortLabels[v.unit]}</td>
                  <td className={v.stockQuantity === 0 ? 'text-danger' : ''}>{v.stockQuantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )
}
