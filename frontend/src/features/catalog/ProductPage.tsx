import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { formatDate, formatXof } from '../../shared/format'
import { categoryInfo, unitLabels } from '../../shared/labels'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Loading } from '../../shared/ui/Loading'
import { ProductVisual } from '../../shared/ui/ProductVisual'
import { QuantityInput } from '../../shared/ui/QuantityInput'
import { useCart } from '../cart/useCart'
import { useProduct } from './queries'

export function ProductPage() {
  const { id = '' } = useParams()
  const product = useProduct(id)
  const cart = useCart()
  const [variantId, setVariantId] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  if (product.isPending) return <Loading />
  if (product.isError) return <div className="page"><ErrorBox error={product.error} /></div>

  const p = product.data
  const available = p.variants.filter((v) => v.stockQuantity > 0)
  const selected = p.variants.find((v) => v.id === variantId) ?? available[0] ?? p.variants[0]
  const inCart = cart.items.find((i) => i.variantId === selected?.id)?.quantity ?? 0
  const maxAddable = selected ? selected.stockQuantity - inCart : 0

  function addToCart() {
    if (!selected) return
    cart.add({
      variantId: selected.id, productId: p.id, productName: p.name, category: p.category, imageUrl: p.imageUrl,
      unit: selected.unit, priceXof: selected.priceXof, stockQuantity: selected.stockQuantity,
    }, quantity)
    setQuantity(1)
    setAdded(true)
  }

  return (
    <div className="page">
      <nav className="breadcrumb">
        <Link to="/produits">Produits</Link> / <Link to={`/produits?categorie=${p.category}`}>{categoryInfo(p.category).label}</Link>
      </nav>

      <div className="product-layout">
        <ProductVisual category={p.category} imageUrl={p.imageUrl} name={p.name} size="lg" />

        <div className="product-info">
          <h1>{p.name}</h1>
          <p className="lead">{p.description}</p>

          {p.isArchived ? (
            <div className="alert">Ce produit n'est plus vendu.</div>
          ) : (
            <>
              <fieldset className="variants">
                <legend>Format</legend>
                {p.variants.map((v) => (
                  <label key={v.id} className={`variant${selected?.id === v.id ? ' is-active' : ''}${v.stockQuantity === 0 ? ' is-disabled' : ''}`}>
                    <input
                      type="radio"
                      name="variant"
                      checked={selected?.id === v.id}
                      disabled={v.stockQuantity === 0}
                      onChange={() => { setVariantId(v.id); setQuantity(1); setAdded(false) }}
                    />
                    <span className="variant-unit">{unitLabels[v.unit]}</span>
                    <span className="variant-price">{formatXof(v.priceXof)}</span>
                    <span className="variant-stock">{v.stockQuantity === 0 ? 'épuisé' : v.stockQuantity <= 5 ? `plus que ${v.stockQuantity}` : 'en stock'}</span>
                  </label>
                ))}
              </fieldset>

              {selected && selected.stockQuantity > 0 && (
                <div className="buy-row">
                  <QuantityInput value={quantity} max={Math.max(1, maxAddable)} onChange={setQuantity} />
                  <button type="button" className="btn btn-primary btn-lg" disabled={maxAddable <= 0} onClick={addToCart}>
                    Ajouter · {formatXof(selected.priceXof * quantity)}
                  </button>
                </div>
              )}
              {maxAddable <= 0 && selected && selected.stockQuantity > 0 && (
                <p className="muted">Tu as déjà tout le stock disponible dans ton panier.</p>
              )}
              {added && (
                <div className="alert alert-success">
                  Ajouté au panier. <Link to="/panier">Voir le panier →</Link>
                </div>
              )}
            </>
          )}

          {p.lots.length > 0 && (
            <section className="origin">
              <h2>🔎 D'où ça vient</h2>
              <ul>
                {p.lots.map((lot) => (
                  <li key={lot.code}>
                    <Link to={`/lots/${lot.code}`}>
                      <strong>{lot.producerName}</strong>, {lot.village} · produit le {formatDate(lot.producedAt)}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
