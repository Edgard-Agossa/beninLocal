import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { api } from '../../api/endpoints'
import { ApiError } from '../../api/problem'
import { formatDate } from '../../shared/format'
import { unitLabels } from '../../shared/labels'
import { EmptyState } from '../../shared/ui/EmptyState'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Loading } from '../../shared/ui/Loading'
import { ProductVisual } from '../../shared/ui/ProductVisual'
import { ProducerAvatar } from '../producers/ProducerAvatar'

// La page ouverte en scannant le QR code d'un sac.
export function LotPage() {
  const { code = '' } = useParams()
  const lot = useQuery({ queryKey: ['lots', code], queryFn: () => api.lots.get(code), retry: false })

  if (lot.isPending) return <Loading />
  if (lot.error instanceof ApiError && lot.error.status === 404) {
    return (
      <EmptyState emoji="❓" title="Lot inconnu">
        <p>Le code <strong>{code}</strong> ne correspond à aucun lot. Vérifie le QR code sur le sac.</p>
      </EmptyState>
    )
  }
  if (lot.isError) return <div className="page"><ErrorBox error={lot.error} /></div>

  const l = lot.data
  return (
    <div className="page page-narrow">
      <div className="trace">
        <p className="trace-badge">✅ Lot vérifié · {l.code}</p>

        <div className="trace-product">
          <ProductVisual category={l.category} imageUrl={null} name={l.productName} size="sm" />
          <div>
            <h1>{l.productName}</h1>
            <p className="muted">Produit le {formatDate(l.producedAt)} · {l.quantity} × {unitLabels[l.unit].replace(/^le /, '')}</p>
          </div>
        </div>

        <ol className="trace-steps">
          <li><strong>Produit</strong> à {l.producer.village} ({l.producer.commune})</li>
          <li><strong>Contrôlé</strong> et ensaché par beninLocal</li>
          <li><strong>Livré</strong> jusqu'à toi</li>
        </ol>

        <div className="trace-producer">
          <ProducerAvatar producer={l.producer} />
          <div>
            <h2>{l.producer.name}</h2>
            <p>{l.producer.story}</p>
            <Link to={`/producteurs/${l.producer.id}`}>Découvrir ce producteur →</Link>
          </div>
        </div>

        <Link to={`/produits/${l.productId}`} className="btn btn-primary btn-block">Racheter ce produit</Link>
      </div>
    </div>
  )
}
