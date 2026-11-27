import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { api } from '../../api/endpoints'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Loading } from '../../shared/ui/Loading'
import { ProducerAvatar } from './ProducerAvatar'

export function ProducersPage() {
  const producers = useQuery({ queryKey: ['producers'], queryFn: api.producers.list })

  return (
    <div className="page">
      <h1>Nos producteurs</h1>
      <p className="lead">Derrière chaque sac, il y a des femmes et des hommes. Voici ceux qui nous font confiance.</p>

      {producers.isPending && <Loading />}
      {producers.isError && <ErrorBox error={producers.error} onRetry={() => producers.refetch()} />}
      <div className="producer-grid">
        {producers.data?.map((p) => (
          <Link key={p.id} to={`/producteurs/${p.id}`} className="card producer-card">
            <ProducerAvatar producer={p} />
            <div>
              <h3>{p.name}</h3>
              <p className="muted">📍 {p.village}, {p.commune}</p>
              <p className="producer-story">{p.story}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
