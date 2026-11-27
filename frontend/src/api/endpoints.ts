import { http, toQueryString } from './client'
import type {
  CreateLotRequest, CreateOrderRequest, CurrentUser, DashboardStats, DeliveryZone, LoginRequest,
  LoginResponse, Lot, Order, OrderStatus, PagedResult, PaymentInitResponse, Producer, ProductDetail,
  ProductQuery, ProductSummary, UpsertDeliveryZoneRequest, UpsertProducerRequest, UpsertProductRequest,
} from './types'

const V1 = '/api/v1'

// Une fonction par route de MarketService : c'est la liste exacte de ce que le backend doit exposer.
export const api = {
  products: {
    list: (query: ProductQuery) => http.get<PagedResult<ProductSummary>>(`${V1}/products${toQueryString(query)}`),
    get: (id: string) => http.get<ProductDetail>(`${V1}/products/${id}`),
    create: (body: UpsertProductRequest) => http.post<ProductDetail>(`${V1}/products`, body),
    update: (id: string, body: UpsertProductRequest) => http.put<ProductDetail>(`${V1}/products/${id}`, body),
    archive: (id: string) => http.delete(`${V1}/products/${id}`),
  },
  producers: {
    list: () => http.get<Producer[]>(`${V1}/producers`),
    get: (id: string) => http.get<Producer>(`${V1}/producers/${id}`),
    create: (body: UpsertProducerRequest) => http.post<Producer>(`${V1}/producers`, body),
    update: (id: string, body: UpsertProducerRequest) => http.put<Producer>(`${V1}/producers/${id}`, body),
  },
  lots: {
    list: () => http.get<Lot[]>(`${V1}/lots`),
    get: (code: string) => http.get<Lot>(`${V1}/lots/${encodeURIComponent(code)}`),
    create: (body: CreateLotRequest) => http.post<Lot>(`${V1}/lots`, body),
  },
  deliveryZones: {
    list: () => http.get<DeliveryZone[]>(`${V1}/delivery-zones`),
    create: (body: UpsertDeliveryZoneRequest) => http.post<DeliveryZone>(`${V1}/delivery-zones`, body),
    update: (id: string, body: UpsertDeliveryZoneRequest) => http.put<DeliveryZone>(`${V1}/delivery-zones/${id}`, body),
  },
  orders: {
    create: (body: CreateOrderRequest) => http.post<Order>(`${V1}/orders`, body),
    get: (id: string) => http.get<Order>(`${V1}/orders/${id}`),
    mine: () => http.get<Order[]>(`${V1}/orders/me`),
    cancel: (id: string) => http.patch(`${V1}/orders/${id}/cancel`),
    pay: (id: string) => http.post<PaymentInitResponse>(`${V1}/orders/${id}/payments`),
  },
  admin: {
    dashboard: () => http.get<DashboardStats>(`${V1}/admin/dashboard`),
    orders: (status?: OrderStatus) => http.get<Order[]>(`${V1}/admin/orders${toQueryString({ status })}`),
    changeOrderStatus: (id: string, status: OrderStatus) => http.patch(`${V1}/admin/orders/${id}/status`, { status }),
  },
  auth: {
    requestCode: (phone: string) => http.post<void>(`${V1}/auth/code`, { phone }),
    login: (body: LoginRequest) => http.post<LoginResponse>(`${V1}/auth/login`, body),
    me: () => http.get<CurrentUser>(`${V1}/auth/me`),
  },
}
