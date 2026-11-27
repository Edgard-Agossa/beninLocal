import type { DeliveryZone, Order, ProductCategory, ProductVariant, Producer, SaleUnit } from '../api/types'

// Données de la maquette, conservées dans le navigateur (localStorage).

export interface MockProduct {
  id: string
  name: string
  description: string
  category: ProductCategory
  imageUrl: string | null
  isArchived: boolean
  variants: ProductVariant[]
}

export interface MockLot {
  code: string
  productId: string
  producerId: string
  producedAt: string
  quantity: number
  unit: SaleUnit
}

export interface MockOrder extends Order {
  customerId: string
  zoneId: string
}

export interface MockDb {
  products: MockProduct[]
  producers: Producer[]
  lots: MockLot[]
  zones: DeliveryZone[]
  orders: MockOrder[]
  orderCounter: number
}

const STORAGE_KEY = 'beninlocal.mockdb.v1'

function variant(id: string, unit: SaleUnit, priceXof: number, stockQuantity: number): ProductVariant {
  return { id, unit, priceXof, stockQuantity }
}

function seed(): MockDb {
  const producers: Producer[] = [
    { id: 'pr-1', name: 'Coopérative Alafia', village: 'Savalou', commune: 'Savalou', story: 'Vingt femmes qui transforment le manioc en gari depuis 2009, à la main, comme leurs mères.', photoUrl: null },
    { id: 'pr-2', name: 'Mama Pélagie', village: 'Covè', commune: 'Covè', story: 'Pélagie cultive le haricot et le maïs sur les terres familiales, sans engrais chimique.', photoUrl: null },
    { id: 'pr-3', name: 'Groupement Mahouna', village: 'Dassa-Zoumè', commune: 'Dassa-Zoumè', story: 'Un groupement de jeunes qui produit tapioca et galettes de manioc, séchés au soleil.', photoUrl: null },
  ]

  const products: MockProduct[] = [
    { id: 'p-1', name: 'Gari de Savalou', description: 'Gari blanc, fin et croustillant, bien grillé. Idéal pour le gari trempé ou l\'eba.', category: 'Gari', imageUrl: null, isArchived: false,
      variants: [variant('v-1', 'Bowl', 500, 120), variant('v-2', 'Bag25Kg', 11500, 14), variant('v-3', 'Bag50Kg', 22000, 6)] },
    { id: 'p-2', name: 'Gari jaune (huile rouge)', description: 'Gari préparé à l\'huile de palme, couleur dorée, goût riche.', category: 'Gari', imageUrl: null, isArchived: false,
      variants: [variant('v-4', 'Bowl', 600, 80), variant('v-5', 'Bag25Kg', 13500, 3)] },
    { id: 'p-3', name: 'Haricot blanc', description: 'Haricot blanc trié, sans cailloux, cuisson rapide.', category: 'Beans', imageUrl: null, isArchived: false,
      variants: [variant('v-6', 'Kilogram', 900, 300), variant('v-7', 'Bag50Kg', 42000, 4)] },
    { id: 'p-4', name: 'Haricot rouge', description: 'Haricot rouge de Covè, parfait pour l\'atassi.', category: 'Beans', imageUrl: null, isArchived: false,
      variants: [variant('v-8', 'Kilogram', 1000, 150), variant('v-9', 'Bowl', 1200, 60)] },
    { id: 'p-5', name: 'Tapioca de Dassa', description: 'Gros grains de tapioca, blancs et réguliers.', category: 'Tapioca', imageUrl: null, isArchived: false,
      variants: [variant('v-10', 'Bowl', 700, 90), variant('v-11', 'Bag25Kg', 16000, 5)] },
    { id: 'p-6', name: 'Galette de manioc', description: 'Galettes séchées au soleil, croquantes.', category: 'Galette', imageUrl: null, isArchived: false,
      variants: [variant('v-12', 'Kilogram', 1500, 40)] },
    { id: 'p-7', name: 'Maïs jaune', description: 'Maïs grain sec, récolte de la saison.', category: 'Maize', imageUrl: null, isArchived: false,
      variants: [variant('v-13', 'Kilogram', 350, 800), variant('v-14', 'Bag50Kg', 16500, 2)] },
    { id: 'p-8', name: 'Farine de maïs', description: 'Farine fine pour la pâte (akassa, owo).', category: 'Flour', imageUrl: null, isArchived: false,
      variants: [variant('v-15', 'Kilogram', 600, 0), variant('v-16', 'Bag25Kg', 14000, 0)] },
    { id: 'p-9', name: 'Farine de manioc (lafun)', description: 'Lafun bien séché, sans odeur.', category: 'Flour', imageUrl: null, isArchived: false,
      variants: [variant('v-17', 'Kilogram', 700, 75)] },
  ]

  const lots: MockLot[] = [
    { code: 'BL-GAR-2026-0001', productId: 'p-1', producerId: 'pr-1', producedAt: '2026-10-12', quantity: 40, unit: 'Bag25Kg' },
    { code: 'BL-HAR-2026-0002', productId: 'p-3', producerId: 'pr-2', producedAt: '2026-09-28', quantity: 10, unit: 'Bag50Kg' },
    { code: 'BL-TAP-2026-0003', productId: 'p-5', producerId: 'pr-3', producedAt: '2026-10-20', quantity: 15, unit: 'Bag25Kg' },
    { code: 'BL-MAI-2026-0004', productId: 'p-7', producerId: 'pr-2', producedAt: '2026-10-02', quantity: 30, unit: 'Bag50Kg' },
  ]

  const zones: DeliveryZone[] = [
    { id: 'z-1', name: 'Cotonou', feeXof: 1000, isActive: true },
    { id: 'z-2', name: 'Abomey-Calavi', feeXof: 1500, isActive: true },
    { id: 'z-3', name: 'Porto-Novo', feeXof: 2500, isActive: true },
  ]

  return { products, producers, lots, zones, orders: [], orderCounter: 0 }
}

let cache: MockDb | null = null

export function getDb(): MockDb {
  if (cache) return cache
  const stored = localStorage.getItem(STORAGE_KEY)
  cache = stored ? (JSON.parse(stored) as MockDb) : seed()
  return cache
}

export function saveDb(): void {
  if (cache) localStorage.setItem(STORAGE_KEY, JSON.stringify(cache))
}

export function resetDb(): void {
  localStorage.removeItem(STORAGE_KEY)
  cache = null
}

export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
}
