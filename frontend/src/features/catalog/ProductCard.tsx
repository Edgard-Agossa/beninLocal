import { Link } from 'react-router'
import type { ProductSummary } from '../../api/types'
import { formatXof } from '../../shared/format'
import { categoryInfo } from '../../shared/labels'
import { ProductVisual } from '../../shared/ui/ProductVisual'

export function ProductCard({ product }: { product: ProductSummary }) {
  return (
    <Link to={`/produits/${product.id}`} className={`card product-card${product.inStock ? '' : ' is-out'}`}>
      <ProductVisual category={product.category} imageUrl={product.imageUrl} name={product.name} />
      <div className="product-card-body">
        <span className="product-card-category">{categoryInfo(product.category).label}</span>
        <h3>{product.name}</h3>
        <p className="product-card-price">
          {product.inStock ? <>dès <strong>{formatXof(product.minPriceXof)}</strong></> : 'Bientôt de retour'}
        </p>
      </div>
    </Link>
  )
}
