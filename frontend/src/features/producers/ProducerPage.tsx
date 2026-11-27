import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { api } from '../../api/endpoints'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Loading } from '../../shared/ui/Loading'
import { ProducerAvatar } from './ProducerAvatar'

export function ProducerPage() {
  const { id = '' } = useParams()
  const producer = useQuery({ queryKey: ['producers', id], queryFn: () => api.producers.get(id) })

  if (producer.isPending) return <Loading />
  if (producer.isError) return <div className="page"><ErrorBox error={producer.error} /></div>

  const p = producer.data
  return (
    <div className="page page-narrow">
      <nav className="breadcrumb"><Link to="/producteurs">Producteurs</Link></nav>
      <div className="producer-hero">
        <ProducerAvatar producer={p} size="lg" />
        <div>
          <h1>{p.name}</h1>
          <p className="muted">📍 {p.village}, commune de {p.commune}</p>
        </div>
      </div>
      <p className="lead">{p.story}</p>
      <Link to="/produits" className="btn btn-primary">Voir les produits</Link>
    </div>
  )
}
