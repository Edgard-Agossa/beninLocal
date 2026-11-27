import type { OrderStatus, ProductCategory, SaleUnit } from '../api/types'

export const categories: { value: ProductCategory; label: string; emoji: string; color: string }[] = [
  { value: 'Gari', label: 'Gari', emoji: '🥣', color: '#f6e7c1' },
  { value: 'Beans', label: 'Haricot', emoji: '🫘', color: '#f3d6cf' },
  { value: 'Tapioca', label: 'Tapioca', emoji: '⚪', color: '#e8eef2' },
  { value: 'Galette', label: 'Galette', emoji: '🫓', color: '#f1e1c6' },
  { value: 'Maize', label: 'Maïs', emoji: '🌽', color: '#fbefb3' },
  { value: 'Flour', label: 'Farine', emoji: '🌾', color: '#efe9dc' },
  { value: 'Other', label: 'Autres', emoji: '🧺', color: '#e3efe3' },
]

export const categoryInfo = (value: ProductCategory) => categories.find((c) => c.value === value)!

export const unitLabels: Record<SaleUnit, string> = {
  Kilogram: 'le kg',
  Bowl: 'le bol',
  Bag25Kg: 'le sac de 25 kg',
  Bag50Kg: 'le sac de 50 kg',
}

export const unitShortLabels: Record<SaleUnit, string> = {
  Kilogram: 'kg',
  Bowl: 'bol',
  Bag25Kg: 'sac 25 kg',
  Bag50Kg: 'sac 50 kg',
}

export const saleUnits = Object.keys(unitLabels) as SaleUnit[]

export const statusLabels: Record<OrderStatus, string> = {
  Pending: 'En attente de paiement',
  Paid: 'Payée',
  Preparing: 'En préparation',
  OutForDelivery: 'En livraison',
  Delivered: 'Livrée',
  Cancelled: 'Annulée',
}

// Étapes affichées dans le suivi de commande.
export const orderSteps: OrderStatus[] = ['Pending', 'Paid', 'Preparing', 'OutForDelivery', 'Delivered']
