import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { QRCodeSVG } from 'qrcode.react'
import { useState, type FormEvent } from 'react'
import { api } from '../../api/endpoints'
import { ApiError } from '../../api/problem'
import type { CreateLotRequest, Lot, SaleUnit } from '../../api/types'
import { formatDate } from '../../shared/format'
import { saleUnits, unitShortLabels } from '../../shared/labels'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Field } from '../../shared/ui/Field'
import { Loading } from '../../shared/ui/Loading'

const lotUrl = (code: string) => `${window.location.origin}/lots/${encodeURIComponent(code)}`

export function AdminLotsPage() {
  const lots = useQuery({ queryKey: ['lots'], queryFn: api.lots.list })
  const [showForm, setShowForm] = useState(false)
  const [printing, setPrinting] = useState<Lot | null>(null)

  return (
    <>
      <div className="section-head">
        <h1>Lots & QR codes</h1>
        {!showForm && <button type="button" className="btn btn-primary" onClick={() => setShowForm(true)}>+ Nouveau lot</button>}
      </div>
      <p className="muted">Chaque lot reçoit un code unique. Imprime son QR code et colle-le sur les sacs : le client le scanne et voit l'origine.</p>

      {showForm && <LotForm onDone={(lot) => { setShowForm(false); if (lot) setPrinting(lot) }} />}
      {printing && <QrLabel lot={printing} onClose={() => setPrinting(null)} />}

      {lots.isPending && <Loading />}
      {lots.isError && <ErrorBox error={lots.error} />}
      {lots.data && (
        <table className="table">
          <thead><tr><th>Code</th><th>Produit</th><th>Producteur</th><th>Produit le</th><th>Quantité</th><th /></tr></thead>
          <tbody>
            {lots.data.map((l) => (
              <tr key={l.code}>
                <td><code>{l.code}</code></td>
                <td>{l.productName}</td>
                <td>{l.producer.name}</td>
                <td>{formatDate(l.producedAt)}</td>
                <td>{l.quantity} × {unitShortLabels[l.unit]}</td>
                <td><button type="button" className="btn btn-ghost btn-sm" onClick={() => setPrinting(l)}>QR code</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

function LotForm({ onDone }: { onDone: (created: Lot | null) => void }) {
  const queryClient = useQueryClient()
  const products = useQuery({ queryKey: ['products', 'list', 'all'], queryFn: () => api.products.list({ page: 1, pageSize: 100 }) })
  const producers = useQuery({ queryKey: ['producers'], queryFn: api.producers.list })
  const [form, setForm] = useState<CreateLotRequest>(() => ({
    productId: '', producerId: '', producedAt: new Date().toISOString().slice(0, 10), quantity: 1, unit: 'Bag25Kg',
  }))

  const create = useMutation({
    mutationFn: api.lots.create,
    onSuccess: (lot) => {
      queryClient.invalidateQueries({ queryKey: ['lots'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      onDone(lot)
    },
  })

  const err = (field: string) => (create.error instanceof ApiError ? create.error.fieldError(field) : undefined)
  const set = (change: Partial<CreateLotRequest>) => setForm({ ...form, ...change })

  function submit(e: FormEvent) {
    e.preventDefault()
    create.mutate(form)
  }

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>Nouveau lot</h2>
      <div className="form-row">
        <Field label="Produit" error={err('productId')}>
          <select className="input" value={form.productId} onChange={(e) => set({ productId: e.target.value })}>
            <option value="">Choisir…</option>
            {products.data?.items.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
        <Field label="Producteur" error={err('producerId')}>
          <select className="input" value={form.producerId} onChange={(e) => set({ producerId: e.target.value })}>
            <option value="">Choisir…</option>
            {producers.data?.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.village})</option>)}
          </select>
        </Field>
      </div>
      <div className="form-row">
        <Field label="Date de production" error={err('producedAt')}>
          <input className="input" type="date" value={form.producedAt} onChange={(e) => set({ producedAt: e.target.value })} />
        </Field>
        <Field label="Quantité" error={err('quantity')}>
          <input className="input" type="number" min={1} value={form.quantity} onChange={(e) => set({ quantity: Number(e.target.value) })} />
        </Field>
        <Field label="Format">
          <select className="input" value={form.unit} onChange={(e) => set({ unit: e.target.value as SaleUnit })}>
            {saleUnits.map((u) => <option key={u} value={u}>{unitShortLabels[u]}</option>)}
          </select>
        </Field>
      </div>
      {create.error instanceof ApiError && Object.keys(create.error.fieldErrors).length === 0 && <ErrorBox error={create.error} />}
      <div className="btn-row">
        <button type="button" className="btn btn-ghost" onClick={() => onDone(null)}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={create.isPending}>Créer le lot</button>
      </div>
    </form>
  )
}

// Étiquette à imprimer et coller sur les sacs.
function QrLabel({ lot, onClose }: { lot: Lot; onClose: () => void }) {
  return (
    <div className="card qr-label">
      <div className="qr-print">
        <QRCodeSVG value={lotUrl(lot.code)} size={180} level="M" marginSize={2} />
        <div>
          <strong className="qr-brand">beninLocal</strong>
          <p><strong>{lot.productName}</strong></p>
          <p>{lot.producer.name} · {lot.producer.village}</p>
          <p>Produit le {formatDate(lot.producedAt)}</p>
          <p><code>{lot.code}</code></p>
          <p className="muted">Scanne-moi pour connaître mon origine</p>
        </div>
      </div>
      <div className="btn-row no-print">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Fermer</button>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>🖨️ Imprimer</button>
      </div>
    </div>
  )
}
