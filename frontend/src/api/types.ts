// Contrat entre le front et MarketService : les noms JSON sont en camelCase,
// les enums sont envoyés en texte (JsonStringEnumConverter côté .NET).

export type ProductCategory = 'Beans' | 'Tapioca' | 'Gari' | 'Galette' | 'Maize' | 'Flour' | 'Other'

export type SaleUnit = 'Kilogram' | 'Bowl' | 'Bag25Kg' | 'Bag50Kg'

export type OrderStatus = 'Pending' | 'Paid' | 'Preparing' | 'OutForDelivery' | 'Delivered' | 'Cancelled'

export type UserRole = 'Customer' | 'Admin'

export interface PagedResult<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
}

export interface ProductVariant {
  id: string
  unit: SaleUnit
  priceXof: number
  stockQuantity: number
}

export interface ProductSummary {
  id: string
  name: string
  category: ProductCategory
  imageUrl: string | null
  minPriceXof: number
  inStock: boolean
}

export interface LotSummary {
  code: string
  producerName: string
  village: string
  producedAt: string
}

export interface ProductDetail {
  id: string
  name: string
  description: string
  category: ProductCategory
  imageUrl: string | null
  isArchived: boolean
  variants: ProductVariant[]
  lots: LotSummary[]
}

export interface Producer {
  id: string
  name: string
  village: string
  commune: string
  story: string
  photoUrl: string | null
}

export interface Lot {
  code: string
  productId: string
  productName: string
  category: ProductCategory
  producer: Producer
  producedAt: string
  quantity: number
  unit: SaleUnit
}

export interface DeliveryZone {
  id: string
  name: string
  feeXof: number
  isActive: boolean
}

export interface OrderLine {
  variantId: string
  productName: string
  unit: SaleUnit
  unitPriceXof: number
  quantity: number
  lineTotalXof: number
}

export interface Order {
  id: string
  number: string
  status: OrderStatus
  customerName: string
  phone: string
  address: string
  deliveryZoneName: string
  lines: OrderLine[]
  subtotalXof: number
  deliveryFeeXof: number
  totalXof: number
  createdAt: string
}

export interface LowStockVariant {
  productName: string
  unit: SaleUnit
  stockQuantity: number
}

export interface DashboardStats {
  ordersToday: number
  revenueTodayXof: number
  pendingOrders: number
  lowStockVariants: LowStockVariant[]
}

export interface CurrentUser {
  id: string
  fullName: string
  phone: string
  role: UserRole
}

// --- Corps des requêtes ---

export interface ProductQuery {
  category?: ProductCategory
  search?: string
  sort?: 'name' | 'priceAsc' | 'priceDesc'
  page?: number
  pageSize?: number
}

export interface UpsertVariant {
  id?: string
  unit: SaleUnit
  priceXof: number
  stockQuantity: number
}

export interface UpsertProductRequest {
  name: string
  description: string
  category: ProductCategory
  imageUrl: string | null
  variants: UpsertVariant[]
}

export interface UpsertProducerRequest {
  name: string
  village: string
  commune: string
  story: string
  photoUrl: string | null
}

export interface CreateLotRequest {
  productId: string
  producerId: string
  producedAt: string
  quantity: number
  unit: SaleUnit
}

export interface UpsertDeliveryZoneRequest {
  name: string
  feeXof: number
  isActive: boolean
}

export interface CreateOrderRequest {
  lines: { variantId: string; quantity: number }[]
  deliveryZoneId: string
  customerName: string
  phone: string
  address: string
}

export interface PaymentInitResponse {
  paymentUrl: string
}

export interface LoginRequest {
  phone: string
  code: string
}

export interface LoginResponse {
  accessToken: string
  user: CurrentUser
}
