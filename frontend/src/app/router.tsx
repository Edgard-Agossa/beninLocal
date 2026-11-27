import { createBrowserRouter } from 'react-router'
import { AdminLayout } from '../features/admin/AdminLayout'
import { AdminLotsPage } from '../features/admin/AdminLotsPage'
import { AdminOrdersPage } from '../features/admin/AdminOrdersPage'
import { AdminProducersPage } from '../features/admin/AdminProducersPage'
import { AdminProductsPage } from '../features/admin/AdminProductsPage'
import { AdminZonesPage } from '../features/admin/AdminZonesPage'
import { DashboardPage } from '../features/admin/DashboardPage'
import { ProductFormPage } from '../features/admin/ProductFormPage'
import { LoginPage } from '../features/auth/LoginPage'
import { RequireAuth } from '../features/auth/RequireAuth'
import { CartPage } from '../features/cart/CartPage'
import { CatalogPage } from '../features/catalog/CatalogPage'
import { HomePage } from '../features/catalog/HomePage'
import { ProductPage } from '../features/catalog/ProductPage'
import { LotPage } from '../features/lots/LotPage'
import { CheckoutPage } from '../features/orders/CheckoutPage'
import { MyOrdersPage } from '../features/orders/MyOrdersPage'
import { OrderPage } from '../features/orders/OrderPage'
import { ProducerPage } from '../features/producers/ProducerPage'
import { ProducersPage } from '../features/producers/ProducersPage'
import { Layout } from './Layout'
import { NotFoundPage } from './NotFoundPage'

// Les URL sont en français : ce sont celles que voient les clients.
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/produits', element: <CatalogPage /> },
      { path: '/produits/:id', element: <ProductPage /> },
      { path: '/producteurs', element: <ProducersPage /> },
      { path: '/producteurs/:id', element: <ProducerPage /> },
      { path: '/lots/:code', element: <LotPage /> },
      { path: '/panier', element: <CartPage /> },
      { path: '/connexion', element: <LoginPage /> },
      { path: '/commande', element: <RequireAuth><CheckoutPage /></RequireAuth> },
      { path: '/commandes/:id', element: <RequireAuth><OrderPage /></RequireAuth> },
      { path: '/mes-commandes', element: <RequireAuth><MyOrdersPage /></RequireAuth> },
      {
        path: '/admin',
        element: <RequireAuth admin><AdminLayout /></RequireAuth>,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'commandes', element: <AdminOrdersPage /> },
          { path: 'produits', element: <AdminProductsPage /> },
          { path: 'produits/:id', element: <ProductFormPage /> },
          { path: 'producteurs', element: <AdminProducersPage /> },
          { path: 'lots', element: <AdminLotsPage /> },
          { path: 'zones', element: <AdminZonesPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
