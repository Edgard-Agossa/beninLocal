import { use } from 'react'
import { CartContext } from './CartContext'

export function useCart() {
  const cart = use(CartContext)
  if (!cart) throw new Error('useCart doit être utilisé dans un CartProvider.')
  return cart
}
