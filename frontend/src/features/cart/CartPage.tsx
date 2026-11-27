import { Link } from 'react-router'
import { formatXof } from '../../shared/format'
import { unitLabels } from '../../shared/labels'
import { EmptyState } from '../../shared/ui/EmptyState'
import { ProductVisual } from '../../shared/ui/ProductVisual'
import { QuantityInput } from '../../shared/ui/QuantityInput'
import { useCart } from './useCart'

export function CartPage() {
  const cart = useCart()

  if (cart.items.length === 0) {
    return (
      <EmptyState emoji="🧺" title="Ton panier est vide">
        <Link to="/produits" className="btn btn-primary">Découvrir les produits</Link>
      </EmptyState>
    )
  }

  return (
    <div className="page">
      <h1>Mon panier</h1>
      <div className="checkout-layout">
        <ul className="cart-list">
          {cart.items.map((item) => (
            <li key={item.variantId} className="cart-item">
              <ProductVisual category={item.category} imageUrl={item.imageUrl} name={item.productName} size="sm" />
              <div className="cart-item-info">
                <Link to={`/produits/${item.productId}`}><strong>{item.productName}</strong></Link>
                <span className="muted">{formatXof(item.priceXof)} {unitLabels[item.unit]}</span>
              </div>
              <QuantityInput value={item.quantity} max={item.stockQuantity} onChange={(q) => cart.setQuantity(item.variantId, q)} />
              <strong className="cart-item-total">{formatXof(item.priceXof * item.quantity)}</strong>
              <button type="button" className="btn-icon" aria-label={`Retirer ${item.productName}`} onClick={() => cart.remove(item.variantId)}>✕</button>
            </li>
          ))}
        </ul>

        <aside className="card summary">
          <div className="summary-row"><span>Sous-total</span><strong>{formatXof(cart.subtotalXof)}</strong></div>
          <p className="muted">Les frais de livraison sont calculés à l'étape suivante, selon ta zone.</p>
          <Link to="/commande" className="btn btn-primary btn-block btn-lg">Passer la commande</Link>
          <Link to="/produits" className="btn btn-ghost btn-block">Continuer mes achats</Link>
        </aside>
      </div>
    </div>
  )
}
