import { Link } from 'react-router'
import { categories } from '../../shared/labels'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Loading } from '../../shared/ui/Loading'
import { ProductCard } from './ProductCard'
import { useProducts } from './queries'

const promises = [
  { emoji: '🔎', title: 'Chaque sac a son histoire', text: 'Scanne le QR code : tu vois le producteur, son village et la date de production.' },
  { emoji: '📱', title: 'Paiement Mobile Money', text: 'MTN MoMo ou Moov Money, en quelques secondes.' },
  { emoji: '🛵', title: 'Livré chez toi', text: 'Cotonou, Abomey-Calavi, Porto-Novo… frais affichés avant de payer.' },
]

export function HomePage() {
  const featured = useProducts({ page: 1, pageSize: 4, sort: 'name' })

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <p className="hero-kicker">Du champ béninois à ta cuisine</p>
          <h1>Les produits du pays, dont tu connais l'origine.</h1>
          <p>Gari, haricot, tapioca, maïs, farine… achetés directement aux producteurs, au juste prix.</p>
          <div className="hero-actions">
            <Link to="/produits" className="btn btn-primary btn-lg">Voir les produits</Link>
            <Link to="/producteurs" className="btn btn-light btn-lg">Nos producteurs</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Les catégories</h2>
        <div className="category-grid">
          {categories.filter((c) => c.value !== 'Other').map((c) => (
            <Link key={c.value} to={`/produits?categorie=${c.value}`} className="category-tile" style={{ background: c.color }}>
              <span className="category-emoji" aria-hidden>{c.emoji}</span>
              <span>{c.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">À découvrir</h2>
          <Link to="/produits">Tout voir →</Link>
        </div>
        {featured.isPending && <Loading />}
        {featured.isError && <ErrorBox error={featured.error} onRetry={() => featured.refetch()} />}
        {featured.data && (
          <div className="product-grid">
            {featured.data.items.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      <section className="section promises">
        {promises.map((p) => (
          <div key={p.title} className="promise">
            <span className="promise-emoji" aria-hidden>{p.emoji}</span>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </div>
        ))}
      </section>
    </>
  )
}
