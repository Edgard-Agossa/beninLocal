import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { CartContext, type CartContextValue, type CartItem } from './CartContext'

const STORAGE_KEY = 'beninlocal.cart'

function load(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as CartItem[]
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const value = useMemo<CartContextValue>(() => ({
    items,
    count: items.reduce((sum, i) => sum + i.quantity, 0),
    subtotalXof: items.reduce((sum, i) => sum + i.priceXof * i.quantity, 0),
    add: (item, quantity) =>
      setItems((current) => {
        const existing = current.find((i) => i.variantId === item.variantId)
        if (!existing) return [...current, { ...item, quantity: Math.min(quantity, item.stockQuantity) }]
        return current.map((i) =>
          i.variantId === item.variantId ? { ...i, ...item, quantity: Math.min(i.quantity + quantity, item.stockQuantity) } : i)
      }),
    setQuantity: (variantId, quantity) =>
      setItems((current) => current.map((i) => (i.variantId === variantId ? { ...i, quantity: Math.max(1, quantity) } : i))),
    remove: (variantId) => setItems((current) => current.filter((i) => i.variantId !== variantId)),
    clear: () => setItems([]),
  }), [items])

  return <CartContext value={value}>{children}</CartContext>
}
