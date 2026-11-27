import type { ProductCategory } from '../../api/types'
import { categoryInfo } from '../labels'

// Photo du produit si elle existe, sinon une vignette colorée par catégorie.
export function ProductVisual({ category, imageUrl, name, size = 'md' }: {
  category: ProductCategory
  imageUrl: string | null
  name: string
  size?: 'sm' | 'md' | 'lg'
}) {
  const info = categoryInfo(category)
  if (imageUrl) return <img className={`visual visual-${size}`} src={imageUrl} alt={name} loading="lazy" />

  return (
    <div className={`visual visual-${size}`} style={{ background: info.color }} role="img" aria-label={name}>
      <span aria-hidden>{info.emoji}</span>
    </div>
  )
}
