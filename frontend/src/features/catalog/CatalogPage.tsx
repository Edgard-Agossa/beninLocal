import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import type { ProductCategory, ProductQuery } from '../../api/types'
import { categories } from '../../shared/labels'
import { EmptyState } from '../../shared/ui/EmptyState'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Loading } from '../../shared/ui/Loading'
import { ProductCard } from './ProductCard'
import { useProducts } from './queries'

const PAGE_SIZE = 12

// Les filtres vivent dans l'URL : on peut partager ou recharger la page sans les perdre.
export function CatalogPage() {
  const [params, setParams] = useSearchParams()
  const category = (params.get('categorie') as ProductCategory | null) ?? undefined
  const search = params.get('q') ?? ''
  const sort = (params.get('tri') as ProductQuery['sort'] | null) ?? 'name'
  const page = Number(params.get('page') ?? 1)

  const [searchInput, setSearchInput] = useState(search)
  const searchTimer = useRef<number | undefined>(undefined)
  const products = useProducts({ category, search: search || undefined, sort, page, pageSize: PAGE_SIZE })

  function update(changes: Record<string, string | undefined>) {
    setParams((current) => {
      const next = new URLSearchParams(current)
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value)
        else next.delete(key)
      }
      if (!('page' in changes)) next.delete('page')
      return next
    }, { replace: true })
  }

  // On attend que la saisie se calme avant de lancer la recherche.
  function onSearchChange(value: string) {
    setSearchInput(value)
    window.clearTimeout(searchTimer.current)
    searchTimer.current = window.setTimeout(() => update({ q: value.trim() || undefined }), 350)
  }

  useEffect(() => () => window.clearTimeout(searchTimer.current), [])

  const totalPages = products.data ? Math.max(1, Math.ceil(products.data.totalCount / PAGE_SIZE)) : 1

  return (
    <div className="page">
      <h1>Nos produits</h1>

      <div className="filters">
        <input
          type="search"
          className="input"
          placeholder="Rechercher : gari, haricot…"
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Rechercher un produit"
        />
        <select className="input" value={sort} onChange={(e) => update({ tri: e.target.value })} aria-label="Trier">
          <option value="name">Nom</option>
          <option value="priceAsc">Prix croissant</option>
          <option value="priceDesc">Prix décroissant</option>
        </select>
      </div>

      <div className="chips" role="group" aria-label="Catégories">
        <button type="button" className={`chip${!category ? ' is-active' : ''}`} onClick={() => update({ categorie: undefined })}>
          Tout
        </button>
        {categories.map((c) => (
          <button
            key={c.value}
            type="button"
            className={`chip${category === c.value ? ' is-active' : ''}`}
            onClick={() => update({ categorie: c.value })}
          >
            {c.emoji} {c.label}
          </button>
        ))}
      </div>

      {products.isPending && <Loading />}
      {products.isError && <ErrorBox error={products.error} onRetry={() => products.refetch()} />}
      {products.data && products.data.items.length === 0 && (
        <EmptyState emoji="🧺" title="Aucun produit trouvé">
          <p>Essaie une autre catégorie ou un autre mot.</p>
        </EmptyState>
      )}
      {products.data && products.data.items.length > 0 && (
        <>
          <p className="muted">{products.data.totalCount} produit{products.data.totalCount > 1 ? 's' : ''}</p>
          <div className={`product-grid${products.isPlaceholderData ? ' is-stale' : ''}`}>
            {products.data.items.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          {totalPages > 1 && (
            <nav className="pagination" aria-label="Pages">
              <button type="button" className="btn btn-ghost" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>
                ← Précédent
              </button>
              <span>Page {page} / {totalPages}</span>
              <button type="button" className="btn btn-ghost" disabled={page >= totalPages} onClick={() => update({ page: String(page + 1) })}>
                Suivant →
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  )
}
