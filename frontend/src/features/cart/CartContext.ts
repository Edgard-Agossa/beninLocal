import { createContext } from 'react'
import type { ProductCategory, SaleUnit } from '../../api/types'

export interface CartItem {
  variantId: string
  productId: string
  productName: string
  category: ProductCategory
  imageUrl: string | null
  unit: SaleUnit
  // Prix affiché au moment de l'ajout ; le serveur recalcule le vrai prix à la commande.
  priceXof: number
  stockQuantity: number
  quantity: number
}

export interface CartContextValue {
  items: CartItem[]
  count: number
  subtotalXof: number
  add: (item: Omit<CartItem, 'quantity'>, quantity: number) => void
  setQuantity: (variantId: string, quantity: number) => void
  remove: (variantId: string) => void
  clear: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)
