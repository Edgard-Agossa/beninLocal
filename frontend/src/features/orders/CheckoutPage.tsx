import { useMutation, useQuery } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { api } from '../../api/endpoints'
import { ApiError } from '../../api/problem'
import { formatXof } from '../../shared/format'
import { unitShortLabels } from '../../shared/labels'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Field } from '../../shared/ui/Field'
import { Loading } from '../../shared/ui/Loading'
import { useAuth } from '../auth/useAuth'
import { useCart } from '../cart/useCart'

export function CheckoutPage() {
  const cart = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const zones = useQuery({ queryKey: ['delivery-zones'], queryFn: api.deliveryZones.list })

  const [customerName, setCustomerName] = useState(user?.fullName === 'Client' ? '' : user?.fullName ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [address, setAddress] = useState('')
  const [zoneId, setZoneId] = useState('')

  const createOrder = useMutation({
    mutationFn: api.orders.create,
    onSuccess: (order) => {
      cart.clear()
      navigate(`/commandes/${order.id}`, { replace: true })
    },
  })

  if (cart.items.length === 0 && !createOrder.isSuccess) return <Navigate to="/panier" replace />

  const activeZones = zones.data?.filter((z) => z.isActive) ?? []
  const zone = activeZones.find((z) => z.id === zoneId)
  const total = cart.subtotalXof + (zone?.feeXof ?? 0)
  const error = createOrder.error
  const fieldError = (field: string) => (error instanceof ApiError ? error.fieldError(field) : undefined)
  const hasFieldErrors = error instanceof ApiError && Object.keys(error.fieldErrors).length > 0

  function submit(e: FormEvent) {
    e.preventDefault()
    createOrder.mutate({
      lines: cart.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
      deliveryZoneId: zoneId,
      customerName,
      phone,
      address,
    })
  }

  return (
    <div className="page">
      <h1>Ma commande</h1>
      <form className="checkout-layout" onSubmit={submit} noValidate>
        <div className="card form">
          <h2>Livraison</h2>
          <Field label="Nom complet" error={fieldError('customerName')}>
            <input className="input" autoComplete="name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
          </Field>
          <Field label="Téléphone (le livreur t'appellera)" error={fieldError('phone')} hint="Format : 01 XX XX XX XX">
            <input className="input" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </Field>
          <Field label="Zone de livraison" error={fieldError('deliveryZoneId')}>
            {zones.isPending ? <Loading label="Chargement des zones…" /> : (
              <select className="input" value={zoneId} onChange={(e) => setZoneId(e.target.value)}>
                <option value="">Choisir…</option>
                {activeZones.map((z) => <option key={z.id} value={z.id}>{z.name} · {formatXof(z.feeXof)}</option>)}
              </select>
            )}
          </Field>
          <Field label="Adresse précise" error={fieldError('address')} hint="Quartier, rue, repère (ex. : derrière la pharmacie…)">
            <textarea className="input" rows={3} value={address} onChange={(e) => setAddress(e.target.value)} />
          </Field>
        </div>

        <aside className="card summary">
          <h2>Récapitulatif</h2>
          <ul className="summary-lines">
            {cart.items.map((i) => (
              <li key={i.variantId}>
                <span>{i.quantity} × {i.productName} <span className="muted">({unitShortLabels[i.unit]})</span></span>
                <span>{formatXof(i.priceXof * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="summary-row"><span>Sous-total</span><span>{formatXof(cart.subtotalXof)}</span></div>
          <div className="summary-row"><span>Livraison</span><span>{zone ? formatXof(zone.feeXof) : '—'}</span></div>
          <div className="summary-row summary-total"><span>Total</span><strong>{formatXof(total)}</strong></div>

          {error && !hasFieldErrors && <ErrorBox error={error} />}
          {error instanceof ApiError && error.status === 409 && <Link to="/panier">Modifier mon panier</Link>}

          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={createOrder.isPending}>
            {createOrder.isPending ? 'Validation…' : 'Valider la commande'}
          </button>
          <p className="muted">Tu paieras par Mobile Money à l'étape suivante.</p>
        </aside>
      </form>
    </div>
  )
}
