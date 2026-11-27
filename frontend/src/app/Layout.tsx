import { useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { useAuth } from '../features/auth/useAuth'
import { useCart } from '../features/cart/useCart'

const useMocks = import.meta.env.VITE_USE_MOCKS === 'true'

export function Layout() {
  const { user, isAdmin, signOut } = useAuth()
  const { count } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)
  const close = () => setMenuOpen(false)

  return (
    <div className="shell">
      {useMocks && <div className="mock-banner">Mode maquette : les données sont fictives et restent dans ce navigateur.</div>}

      <header className="header">
        <div className="header-inner">
          <Link to="/" className="logo" onClick={close}>
            <span className="logo-flag" aria-hidden><i /><i /><i /></span>
            benin<strong>Local</strong>
          </Link>

          <nav className={`nav${menuOpen ? ' is-open' : ''}`} aria-label="Navigation principale">
            <NavLink to="/produits" onClick={close}>Produits</NavLink>
            <NavLink to="/producteurs" onClick={close}>Producteurs</NavLink>
            {user && <NavLink to="/mes-commandes" onClick={close}>Mes commandes</NavLink>}
            {isAdmin && <NavLink to="/admin" onClick={close}>Admin</NavLink>}
            {user
              ? <button type="button" className="link" onClick={() => { signOut(); close() }}>Déconnexion</button>
              : <NavLink to="/connexion" onClick={close}>Connexion</NavLink>}
          </nav>

          <div className="header-actions">
            <Link to="/panier" className="cart-link" aria-label={`Panier : ${count} article${count > 1 ? 's' : ''}`} onClick={close}>
              🧺 {count > 0 && <span className="cart-count">{count}</span>}
            </Link>
            <button type="button" className="menu-toggle" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
              ☰
            </button>
          </div>
        </div>
      </header>

      <main className="main">
        <Outlet />
      </main>

      <footer className="footer">
        <p>beninLocal · Les produits du pays, du producteur à ta cuisine.</p>
      </footer>
      <ScrollRestoration />
    </div>
  )
}
