import type { Method } from '../api/client'
import { ApiError } from '../api/problem'
import type {
  CreateLotRequest, CreateOrderRequest, CurrentUser, DashboardStats, Lot, LotSummary, LoginRequest,
  Order, OrderStatus, PagedResult, ProductDetail, ProductSummary, UpsertDeliveryZoneRequest,
  UpsertProducerRequest, UpsertProductRequest,
} from '../api/types'
import { MOCK_ADMIN_PHONE, MOCK_CODE } from './constants'
import { getDb, newId, saveDb, type MockDb, type MockLot, type MockOrder, type MockProduct } from './db'

// Fausse API qui applique les mêmes règles que le cahier des charges.
// Connexion : n'importe quel numéro, code 1234. Le numéro 0100000000 est admin.

const LATENCY_MS = 250

type Handler = (ctx: { params: string[]; query: URLSearchParams; body: unknown; user: CurrentUser | null; db: MockDb }) => unknown

const notFound = (entity: string, id: string) => new ApiError({ status: 404, detail: `${entity} '${id}' introuvable.` })
const conflict = (detail: string) => new ApiError({ status: 409, detail })
const validation = (errors: Record<string, string[]>) =>
  new ApiError({ status: 400, title: 'Données invalides.', errors })

function requireUser(user: CurrentUser | null): CurrentUser {
  if (!user) throw new ApiError({ status: 401, detail: 'Connecte-toi pour continuer.' })
  return user
}

function requireAdmin(user: CurrentUser | null): CurrentUser {
  const current = requireUser(user)
  if (current.role !== 'Admin') throw new ApiError({ status: 403, detail: 'Accès réservé à l\'administrateur.' })
  return current
}

function check(errors: Record<string, string[]>) {
  const filtered = Object.fromEntries(Object.entries(errors).filter(([, messages]) => messages.length > 0))
  if (Object.keys(filtered).length > 0) throw validation(filtered)
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s.-]/g, '').replace(/^\+229/, '')
}

const isBeninPhone = (phone: string) => /^01\d{8}$/.test(normalizePhone(phone))

function userFromToken(token: string | null): CurrentUser | null {
  if (!token?.startsWith('mock.')) return null
  return buildUser(token.slice('mock.'.length))
}

function buildUser(phone: string): CurrentUser {
  const isAdmin = phone === MOCK_ADMIN_PHONE
  return { id: `u-${phone}`, fullName: isAdmin ? 'Administrateur' : 'Client', phone, role: isAdmin ? 'Admin' : 'Customer' }
}

function lotSummaries(db: MockDb, productId: string): LotSummary[] {
  return db.lots
    .filter((l) => l.productId === productId)
    .map((l) => {
      const producer = db.producers.find((p) => p.id === l.producerId)!
      return { code: l.code, producerName: producer.name, village: producer.village, producedAt: l.producedAt }
    })
}

function toDetail(db: MockDb, p: MockProduct): ProductDetail {
  return { ...p, variants: p.variants.map((v) => ({ ...v })), lots: lotSummaries(db, p.id) }
}

function toSummary(p: MockProduct): ProductSummary {
  return {
    id: p.id, name: p.name, category: p.category, imageUrl: p.imageUrl,
    minPriceXof: Math.min(...p.variants.map((v) => v.priceXof)),
    inStock: p.variants.some((v) => v.stockQuantity > 0),
  }
}

function toLot(db: MockDb, l: MockLot): Lot {
  const product = db.products.find((p) => p.id === l.productId)!
  const producer = db.producers.find((p) => p.id === l.producerId)!
  return { code: l.code, productId: product.id, productName: product.name, category: product.category, producer, producedAt: l.producedAt, quantity: l.quantity, unit: l.unit }
}

function toOrder(o: MockOrder): Order {
  const { customerId: _customerId, zoneId: _zoneId, ...order } = o
  return order
}

function findVariant(db: MockDb, variantId: string) {
  for (const product of db.products) {
    const v = product.variants.find((x) => x.id === variantId)
    if (v) return { product, variant: v }
  }
  return null
}

function validateProduct(body: UpsertProductRequest) {
  check({
    name: body.name?.trim() ? [] : ['Le nom est obligatoire.'],
    category: body.category ? [] : ['La catégorie est obligatoire.'],
    variants: body.variants?.length ? [] : ['Ajoute au moins un format de vente.'],
    ...Object.fromEntries((body.variants ?? []).map((v, i) => [`variants[${i}].priceXof`, v.priceXof > 0 ? [] : ['Le prix doit être supérieur à 0.']])),
    ...Object.fromEntries((body.variants ?? []).map((v, i) => [`variants[${i}].stockQuantity`, v.stockQuantity >= 0 ? [] : ['Le stock ne peut pas être négatif.']])),
  })
  const units = body.variants.map((v) => v.unit)
  if (new Set(units).size !== units.length) throw validation({ variants: ['Chaque format ne peut apparaître qu\'une fois.'] })
}

function validateProducer(body: UpsertProducerRequest) {
  check({
    name: body.name?.trim() ? [] : ['Le nom est obligatoire.'],
    village: body.village?.trim() ? [] : ['Le village est obligatoire.'],
    commune: body.commune?.trim() ? [] : ['La commune est obligatoire.'],
  })
}

// Transitions autorisées par l'admin (cf. cahier des charges, section 4).
const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  Paid: 'Preparing',
  Preparing: 'OutForDelivery',
  OutForDelivery: 'Delivered',
}

function restock(db: MockDb, order: MockOrder) {
  for (const line of order.lines) {
    const found = findVariant(db, line.variantId)
    if (found) found.variant.stockQuantity += line.quantity
  }
}

const routes: [Method, RegExp, Handler][] = [
  // --- Catalogue ---
  ['GET', /^\/api\/v1\/products$/, ({ db, query }) => {
    const category = query.get('category')
    const search = query.get('search')?.toLowerCase().trim()
    const sort = query.get('sort') ?? 'name'
    const page = Number(query.get('page') ?? 1)
    const pageSize = Number(query.get('pageSize') ?? 12)

    let items = db.products.filter((p) => !p.isArchived)
    if (category) items = items.filter((p) => p.category === category)
    if (search) items = items.filter((p) => p.name.toLowerCase().includes(search))

    const summaries = items.map(toSummary)
    if (sort === 'priceAsc') summaries.sort((a, b) => a.minPriceXof - b.minPriceXof)
    else if (sort === 'priceDesc') summaries.sort((a, b) => b.minPriceXof - a.minPriceXof)
    else summaries.sort((a, b) => a.name.localeCompare(b.name, 'fr'))

    const result: PagedResult<ProductSummary> = {
      items: summaries.slice((page - 1) * pageSize, page * pageSize), page, pageSize, totalCount: summaries.length,
    }
    return result
  }],
  ['GET', /^\/api\/v1\/products\/([^/]+)$/, ({ db, params }) => {
    const p = db.products.find((x) => x.id === params[0])
    if (!p) throw notFound('Produit', params[0])
    return toDetail(db, p)
  }],
  ['POST', /^\/api\/v1\/products$/, ({ db, body, user }) => {
    requireAdmin(user)
    const req = body as UpsertProductRequest
    validateProduct(req)
    const product: MockProduct = {
      id: newId('p'), name: req.name.trim(), description: req.description.trim(), category: req.category, imageUrl: req.imageUrl, isArchived: false,
      variants: req.variants.map((v) => ({ id: newId('v'), unit: v.unit, priceXof: v.priceXof, stockQuantity: v.stockQuantity })),
    }
    db.products.push(product)
    return toDetail(db, product)
  }],
  ['PUT', /^\/api\/v1\/products\/([^/]+)$/, ({ db, params, body, user }) => {
    requireAdmin(user)
    const product = db.products.find((x) => x.id === params[0])
    if (!product) throw notFound('Produit', params[0])
    const req = body as UpsertProductRequest
    validateProduct(req)
    Object.assign(product, {
      name: req.name.trim(), description: req.description.trim(), category: req.category, imageUrl: req.imageUrl,
      variants: req.variants.map((v) => ({ id: v.id ?? newId('v'), unit: v.unit, priceXof: v.priceXof, stockQuantity: v.stockQuantity })),
    })
    return toDetail(db, product)
  }],
  ['DELETE', /^\/api\/v1\/products\/([^/]+)$/, ({ db, params, user }) => {
    requireAdmin(user)
    const product = db.products.find((x) => x.id === params[0])
    if (!product) throw notFound('Produit', params[0])
    product.isArchived = true
  }],

  // --- Producteurs ---
  ['GET', /^\/api\/v1\/producers$/, ({ db }) => [...db.producers].sort((a, b) => a.name.localeCompare(b.name, 'fr'))],
  ['GET', /^\/api\/v1\/producers\/([^/]+)$/, ({ db, params }) => {
    const p = db.producers.find((x) => x.id === params[0])
    if (!p) throw notFound('Producteur', params[0])
    return p
  }],
  ['POST', /^\/api\/v1\/producers$/, ({ db, body, user }) => {
    requireAdmin(user)
    const req = body as UpsertProducerRequest
    validateProducer(req)
    const producer = { id: newId('pr'), ...req }
    db.producers.push(producer)
    return producer
  }],
  ['PUT', /^\/api\/v1\/producers\/([^/]+)$/, ({ db, params, body, user }) => {
    requireAdmin(user)
    const producer = db.producers.find((x) => x.id === params[0])
    if (!producer) throw notFound('Producteur', params[0])
    const req = body as UpsertProducerRequest
    validateProducer(req)
    Object.assign(producer, req)
    return producer
  }],

  // --- Lots (traçabilité) ---
  ['GET', /^\/api\/v1\/lots$/, ({ db, user }) => {
    requireAdmin(user)
    return db.lots.map((l) => toLot(db, l)).sort((a, b) => b.producedAt.localeCompare(a.producedAt))
  }],
  ['GET', /^\/api\/v1\/lots\/([^/]+)$/, ({ db, params }) => {
    const code = decodeURIComponent(params[0])
    const lot = db.lots.find((l) => l.code === code)
    if (!lot) throw notFound('Lot', code)
    return toLot(db, lot)
  }],
  ['POST', /^\/api\/v1\/lots$/, ({ db, body, user }) => {
    requireAdmin(user)
    const req = body as CreateLotRequest
    const product = db.products.find((p) => p.id === req.productId)
    check({
      productId: product ? [] : ['Choisis un produit.'],
      producerId: db.producers.some((p) => p.id === req.producerId) ? [] : ['Choisis un producteur.'],
      producedAt: req.producedAt && req.producedAt <= new Date().toISOString().slice(0, 10) ? [] : ['La date ne peut pas être dans le futur.'],
      quantity: req.quantity > 0 ? [] : ['La quantité doit être supérieure à 0.'],
    })
    const prefix = product!.category.slice(0, 3).toUpperCase()
    const lot: MockLot = { ...req, code: `BL-${prefix}-${req.producedAt.slice(0, 4)}-${String(db.lots.length + 1).padStart(4, '0')}` }
    db.lots.push(lot)
    return toLot(db, lot)
  }],

  // --- Zones de livraison ---
  ['GET', /^\/api\/v1\/delivery-zones$/, ({ db }) => db.zones],
  ['POST', /^\/api\/v1\/delivery-zones$/, ({ db, body, user }) => {
    requireAdmin(user)
    const req = body as UpsertDeliveryZoneRequest
    check({ name: req.name?.trim() ? [] : ['Le nom est obligatoire.'], feeXof: req.feeXof >= 0 ? [] : ['Les frais ne peuvent pas être négatifs.'] })
    if (db.zones.some((z) => z.name.toLowerCase() === req.name.trim().toLowerCase())) throw conflict('Cette zone existe déjà.')
    const zone = { id: newId('z'), ...req, name: req.name.trim() }
    db.zones.push(zone)
    return zone
  }],
  ['PUT', /^\/api\/v1\/delivery-zones\/([^/]+)$/, ({ db, params, body, user }) => {
    requireAdmin(user)
    const zone = db.zones.find((z) => z.id === params[0])
    if (!zone) throw notFound('Zone', params[0])
    const req = body as UpsertDeliveryZoneRequest
    check({ name: req.name?.trim() ? [] : ['Le nom est obligatoire.'], feeXof: req.feeXof >= 0 ? [] : ['Les frais ne peuvent pas être négatifs.'] })
    Object.assign(zone, req)
    return zone
  }],

  // --- Commandes ---
  ['POST', /^\/api\/v1\/orders$/, ({ db, body, user }) => {
    const current = requireUser(user)
    const req = body as CreateOrderRequest
    check({
      lines: req.lines?.length ? [] : ['Le panier est vide.'],
      customerName: req.customerName?.trim() ? [] : ['Ton nom est obligatoire.'],
      phone: isBeninPhone(req.phone ?? '') ? [] : ['Numéro béninois attendu : 01 suivi de 8 chiffres.'],
      address: req.address?.trim().length >= 5 ? [] : ['Indique une adresse précise (quartier, repère…).'],
      deliveryZoneId: req.deliveryZoneId ? [] : ['Choisis une zone de livraison.'],
    })

    const zone = db.zones.find((z) => z.id === req.deliveryZoneId && z.isActive)
    if (!zone) throw notFound('Zone', req.deliveryZoneId)

    const lines = req.lines.map((l) => {
      const found = findVariant(db, l.variantId)
      if (!found || found.product.isArchived) throw conflict('Un produit de ton panier n\'est plus disponible.')
      if (l.quantity <= 0) throw validation({ lines: ['La quantité doit être supérieure à 0.'] })
      if (found.variant.stockQuantity < l.quantity) throw conflict(`Stock insuffisant pour « ${found.product.name} » (il en reste ${found.variant.stockQuantity}).`)
      return { variantId: l.variantId, productName: found.product.name, unit: found.variant.unit, unitPriceXof: found.variant.priceXof, quantity: l.quantity, lineTotalXof: found.variant.priceXof * l.quantity }
    })

    const subtotal = lines.reduce((sum, l) => sum + l.lineTotalXof, 0)
    db.orderCounter += 1
    const order: MockOrder = {
      id: newId('o'), number: `BL-${String(db.orderCounter).padStart(5, '0')}`, status: 'Pending', customerId: current.id, zoneId: zone.id,
      customerName: req.customerName.trim(), phone: normalizePhone(req.phone), address: req.address.trim(), deliveryZoneName: zone.name,
      lines, subtotalXof: subtotal, deliveryFeeXof: zone.feeXof, totalXof: subtotal + zone.feeXof, createdAt: new Date().toISOString(),
    }
    db.orders.push(order)
    return toOrder(order)
  }],
  ['GET', /^\/api\/v1\/orders\/me$/, ({ db, user }) => {
    const current = requireUser(user)
    return db.orders.filter((o) => o.customerId === current.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(toOrder)
  }],
  ['GET', /^\/api\/v1\/orders\/([^/]+)$/, ({ db, params, user }) => {
    const current = requireUser(user)
    const order = db.orders.find((o) => o.id === params[0])
    if (!order || (order.customerId !== current.id && current.role !== 'Admin')) throw notFound('Commande', params[0])
    return toOrder(order)
  }],
  ['PATCH', /^\/api\/v1\/orders\/([^/]+)\/cancel$/, ({ db, params, user }) => {
    const current = requireUser(user)
    const order = db.orders.find((o) => o.id === params[0] && o.customerId === current.id)
    if (!order) throw notFound('Commande', params[0])
    if (order.status !== 'Pending' && order.status !== 'Paid') throw conflict('Cette commande est déjà en préparation, elle ne peut plus être annulée.')
    if (order.status === 'Paid') restock(db, order)
    order.status = 'Cancelled'
  }],
  // En vrai, le prestataire renvoie une URL de paiement, puis confirme par webhook. Ici, on confirme tout de suite.
  ['POST', /^\/api\/v1\/orders\/([^/]+)\/payments$/, ({ db, params, user }) => {
    const current = requireUser(user)
    const order = db.orders.find((o) => o.id === params[0] && o.customerId === current.id)
    if (!order) throw notFound('Commande', params[0])
    if (order.status !== 'Pending') throw conflict('Cette commande est déjà payée ou annulée.')
    for (const line of order.lines) {
      const found = findVariant(db, line.variantId)
      if (!found || found.variant.stockQuantity < line.quantity) throw conflict(`Stock insuffisant pour « ${line.productName} ».`)
    }
    for (const line of order.lines) findVariant(db, line.variantId)!.variant.stockQuantity -= line.quantity
    order.status = 'Paid'
    return { paymentUrl: `/commandes/${order.id}?paiement=ok` }
  }],

  // --- Administration ---
  ['GET', /^\/api\/v1\/admin\/dashboard$/, ({ db, user }) => {
    requireAdmin(user)
    const today = new Date().toISOString().slice(0, 10)
    const todays = db.orders.filter((o) => o.createdAt.startsWith(today) && o.status !== 'Cancelled')
    const stats: DashboardStats = {
      ordersToday: todays.length,
      revenueTodayXof: todays.filter((o) => o.status !== 'Pending').reduce((s, o) => s + o.totalXof, 0),
      pendingOrders: db.orders.filter((o) => o.status === 'Paid' || o.status === 'Preparing').length,
      lowStockVariants: db.products.filter((p) => !p.isArchived).flatMap((p) =>
        p.variants.filter((v) => v.stockQuantity <= 5).map((v) => ({ productName: p.name, unit: v.unit, stockQuantity: v.stockQuantity }))),
    }
    return stats
  }],
  ['GET', /^\/api\/v1\/admin\/orders$/, ({ db, user, query }) => {
    requireAdmin(user)
    const status = query.get('status')
    return db.orders.filter((o) => !status || o.status === status).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(toOrder)
  }],
  ['PATCH', /^\/api\/v1\/admin\/orders\/([^/]+)\/status$/, ({ db, params, body, user }) => {
    requireAdmin(user)
    const order = db.orders.find((o) => o.id === params[0])
    if (!order) throw notFound('Commande', params[0])
    const { status } = body as { status: OrderStatus }
    if (status === 'Cancelled') {
      if (order.status === 'Delivered' || order.status === 'Cancelled') throw conflict('Cette commande ne peut plus être annulée.')
      if (order.status !== 'Pending') restock(db, order)
    } else if (nextStatus[order.status] !== status) {
      throw conflict(`Impossible de passer de ${order.status} à ${status}.`)
    }
    order.status = status
  }],

  // --- Connexion ---
  ['POST', /^\/api\/v1\/auth\/code$/, ({ body }) => {
    const { phone } = body as { phone: string }
    check({ phone: isBeninPhone(phone ?? '') ? [] : ['Numéro béninois attendu : 01 suivi de 8 chiffres.'] })
  }],
  ['POST', /^\/api\/v1\/auth\/login$/, ({ body }) => {
    const req = body as LoginRequest
    if (req.code !== MOCK_CODE) throw validation({ code: ['Code incorrect.'] })
    const phone = normalizePhone(req.phone)
    return { accessToken: `mock.${phone}`, user: buildUser(phone) }
  }],
  ['GET', /^\/api\/v1\/auth\/me$/, ({ user }) => requireUser(user)],
]

export async function handleMockRequest<T>(method: Method, url: string, body: unknown, token: string | null): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS))

  const [path, queryString] = url.split('?')
  for (const [routeMethod, pattern, handler] of routes) {
    const match = routeMethod === method ? pattern.exec(path) : null
    if (!match) continue

    const db = getDb()
    // Copie du corps : la maquette ne doit jamais modifier un objet du front.
    const payload = body === undefined ? undefined : structuredClone(body)
    const result = handler({ params: match.slice(1), query: new URLSearchParams(queryString), body: payload, user: userFromToken(token), db })
    saveDb()
    return structuredClone(result) as T
  }

  throw new ApiError({ status: 404, detail: `Route maquette absente : ${method} ${path}` })
}
