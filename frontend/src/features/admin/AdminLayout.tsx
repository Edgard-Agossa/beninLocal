import { NavLink, Outlet } from 'react-router'

const links = [
  { to: '/admin', label: '📊 Tableau de bord', end: true },
  { to: '/admin/commandes', label: '📦 Commandes' },
  { to: '/admin/produits', label: '🧺 Produits' },
  { to: '/admin/producteurs', label: '👩🏾‍🌾 Producteurs' },
  { to: '/admin/lots', label: '🔎 Lots & QR codes' },
  { to: '/admin/zones', label: '🛵 Zones de livraison' },
]

export function AdminLayout() {
  return (
    <div className="admin">
      <nav className="admin-nav" aria-label="Administration">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'is-active' : '')}>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  )
}
