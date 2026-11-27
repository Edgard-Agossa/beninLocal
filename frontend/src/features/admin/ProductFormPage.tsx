import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../../api/endpoints'
import { ApiError } from '../../api/problem'
import type { ProductCategory, ProductDetail, UpsertProductRequest, UpsertVariant } from '../../api/types'
import { categories, saleUnits, unitShortLabels } from '../../shared/labels'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Field } from '../../shared/ui/Field'
import { Loading } from '../../shared/ui/Loading'
import { productKeys, useProduct } from '../catalog/queries'

const emptyProduct: UpsertProductRequest = {
  name: '', description: '', category: 'Gari', imageUrl: null,
  variants: [{ unit: 'Kilogram', priceXof: 0, stockQuantity: 0 }],
}

// Création (/admin/produits/nouveau) et modification (/admin/produits/:id).
export function ProductFormPage() {
  const { id } = useParams()
  const isNew = !id || id === 'nouveau'
  const product = useProduct(isNew ? '' : id)

  if (!isNew && product.isPending) return <Loading />
  if (!isNew && product.isError) return <ErrorBox error={product.error} />

  return <ProductForm key={id ?? 'new'} productId={isNew ? null : id} initial={isNew ? emptyProduct : toRequest(product.data!)} />
}

function toRequest(p: ProductDetail): UpsertProductRequest {
  return { name: p.name, description: p.description, category: p.category, imageUrl: p.imageUrl, variants: p.variants.map((v) => ({ ...v })) }
}

function ProductForm({ productId, initial }: { productId: string | null; initial: UpsertProductRequest }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [form, setForm] = useState(initial)

  const save = useMutation({
    mutationFn: (body: UpsertProductRequest) => (productId ? api.products.update(productId, body) : api.products.create(body)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.all })
      navigate('/admin/produits')
    },
  })

  const err = (field: string) => (save.error instanceof ApiError ? save.error.fieldError(field) : undefined)
  const hasFieldErrors = save.error instanceof ApiError && Object.keys(save.error.fieldErrors).length > 0
  const usedUnits = form.variants.map((v) => v.unit)
  const freeUnit = saleUnits.find((u) => !usedUnits.includes(u))

  const setVariant = (index: number, change: Partial<UpsertVariant>) =>
    setForm({ ...form, variants: form.variants.map((v, i) => (i === index ? { ...v, ...change } : v)) })

  function submit(e: FormEvent) {
    e.preventDefault()
    save.mutate({ ...form, imageUrl: form.imageUrl?.trim() || null })
  }

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <nav className="breadcrumb"><Link to="/admin/produits">Produits</Link></nav>
      <h1>{productId ? 'Modifier le produit' : 'Nouveau produit'}</h1>

      <Field label="Nom" error={err('name')}>
        <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </Field>
      <Field label="Catégorie" error={err('category')}>
        <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ProductCategory })}>
          {categories.map((c) => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
        </select>
      </Field>
      <Field label="Description" error={err('description')}>
        <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </Field>
      <Field label="Lien de la photo (facultatif)" error={err('imageUrl')}>
        <input className="input" type="url" value={form.imageUrl ?? ''} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
      </Field>

      <fieldset className="variant-editor">
        <legend>Formats de vente</legend>
        {err('variants') && <span className="field-error">{err('variants')}</span>}
        {form.variants.map((v, i) => (
          <div key={v.id ?? i} className="variant-row">
            <Field label="Format">
              <select className="input" value={v.unit} onChange={(e) => setVariant(i, { unit: e.target.value as UpsertVariant['unit'] })}>
                {saleUnits.map((u) => (
                  <option key={u} value={u} disabled={u !== v.unit && usedUnits.includes(u)}>{unitShortLabels[u]}</option>
                ))}
              </select>
            </Field>
            <Field label="Prix (FCFA)" error={err(`variants[${i}].priceXof`)}>
              <input className="input" type="number" min={0} step={50} value={v.priceXof} onChange={(e) => setVariant(i, { priceXof: Number(e.target.value) })} />
            </Field>
            <Field label="Stock" error={err(`variants[${i}].stockQuantity`)}>
              <input className="input" type="number" min={0} value={v.stockQuantity} onChange={(e) => setVariant(i, { stockQuantity: Number(e.target.value) })} />
            </Field>
            <button type="button" className="btn-icon" aria-label="Retirer ce format" disabled={form.variants.length === 1}
              onClick={() => setForm({ ...form, variants: form.variants.filter((_, j) => j !== i) })}>✕</button>
          </div>
        ))}
        {freeUnit && (
          <button type="button" className="btn btn-ghost btn-sm"
            onClick={() => setForm({ ...form, variants: [...form.variants, { unit: freeUnit, priceXof: 0, stockQuantity: 0 }] })}>
            + Ajouter un format
          </button>
        )}
      </fieldset>

      {save.error && !hasFieldErrors && <ErrorBox error={save.error} />}
      <div className="btn-row">
        <Link to="/admin/produits" className="btn btn-ghost">Annuler</Link>
        <button type="submit" className="btn btn-primary" disabled={save.isPending}>Enregistrer</button>
      </div>
    </form>
  )
}
