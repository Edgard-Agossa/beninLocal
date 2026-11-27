import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { api } from '../../api/endpoints'
import { ApiError } from '../../api/problem'
import type { DeliveryZone, UpsertDeliveryZoneRequest } from '../../api/types'
import { formatXof } from '../../shared/format'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Field } from '../../shared/ui/Field'
import { Loading } from '../../shared/ui/Loading'

export function AdminZonesPage() {
  const queryClient = useQueryClient()
  const zones = useQuery({ queryKey: ['delivery-zones'], queryFn: api.deliveryZones.list })
  const [form, setForm] = useState<UpsertDeliveryZoneRequest>({ name: '', feeXof: 1000, isActive: true })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['delivery-zones'] })
  const create = useMutation({
    mutationFn: api.deliveryZones.create,
    onSuccess: () => { invalidate(); setForm({ name: '', feeXof: 1000, isActive: true }) },
  })
  const update = useMutation({
    mutationFn: (zone: DeliveryZone) => api.deliveryZones.update(zone.id, { name: zone.name, feeXof: zone.feeXof, isActive: zone.isActive }),
    onSuccess: invalidate,
  })

  const err = (field: string) => (create.error instanceof ApiError ? create.error.fieldError(field) : undefined)

  function submit(e: FormEvent) {
    e.preventDefault()
    create.mutate(form)
  }

  return (
    <>
      <h1>Zones de livraison</h1>

      <form className="card form form-inline" onSubmit={submit} noValidate>
        <Field label="Nouvelle zone" error={err('name')}>
          <input className="input" value={form.name} placeholder="ex. : Ouidah" onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <Field label="Frais (FCFA)" error={err('feeXof')}>
          <input className="input" type="number" min={0} step={100} value={form.feeXof} onChange={(e) => setForm({ ...form, feeXof: Number(e.target.value) })} />
        </Field>
        <button type="submit" className="btn btn-primary" disabled={create.isPending}>Ajouter</button>
      </form>
      {create.error instanceof ApiError && Object.keys(create.error.fieldErrors).length === 0 && <ErrorBox error={create.error} />}
      {update.isError && <ErrorBox error={update.error} />}

      {zones.isPending && <Loading />}
      {zones.data && (
        <table className="table">
          <thead><tr><th>Zone</th><th>Frais</th><th>Active</th></tr></thead>
          <tbody>
            {zones.data.map((z) => (
              <tr key={z.id} className={z.isActive ? '' : 'is-muted'}>
                <td>{z.name}</td>
                <td>{formatXof(z.feeXof)}</td>
                <td>
                  <label className="switch">
                    <input type="checkbox" checked={z.isActive} disabled={update.isPending} onChange={() => update.mutate({ ...z, isActive: !z.isActive })} />
                    <span>{z.isActive ? 'Oui' : 'Non'}</span>
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
