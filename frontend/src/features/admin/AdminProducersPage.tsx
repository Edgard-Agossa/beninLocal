import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { api } from '../../api/endpoints'
import { ApiError } from '../../api/problem'
import type { Producer, UpsertProducerRequest } from '../../api/types'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Field } from '../../shared/ui/Field'
import { Loading } from '../../shared/ui/Loading'
import { ProducerAvatar } from '../producers/ProducerAvatar'

const empty: UpsertProducerRequest = { name: '', village: '', commune: '', story: '', photoUrl: null }

export function AdminProducersPage() {
  const producers = useQuery({ queryKey: ['producers'], queryFn: api.producers.list })
  // null : formulaire fermé ; 'new' : création ; sinon le producteur en cours de modification.
  const [editing, setEditing] = useState<Producer | 'new' | null>(null)

  return (
    <>
      <div className="section-head">
        <h1>Producteurs</h1>
        {editing === null && <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>+ Nouveau producteur</button>}
      </div>

      {editing !== null && (
        <ProducerForm key={editing === 'new' ? 'new' : editing.id} producer={editing === 'new' ? null : editing} onDone={() => setEditing(null)} />
      )}

      {producers.isPending && <Loading />}
      {producers.isError && <ErrorBox error={producers.error} />}
      <ul className="admin-list">
        {producers.data?.map((p) => (
          <li key={p.id} className="card admin-list-item">
            <ProducerAvatar producer={p} />
            <div className="grow">
              <strong>{p.name}</strong>
              <p className="muted">{p.village}, {p.commune}</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(p)}>Modifier</button>
          </li>
        ))}
      </ul>
    </>
  )
}

function ProducerForm({ producer, onDone }: { producer: Producer | null; onDone: () => void }) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState<UpsertProducerRequest>(producer ?? empty)

  const save = useMutation({
    mutationFn: (body: UpsertProducerRequest) => (producer ? api.producers.update(producer.id, body) : api.producers.create(body)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['producers'] })
      onDone()
    },
  })

  const err = (field: string) => (save.error instanceof ApiError ? save.error.fieldError(field) : undefined)
  const set = (change: Partial<UpsertProducerRequest>) => setForm({ ...form, ...change })

  function submit(e: FormEvent) {
    e.preventDefault()
    save.mutate({ ...form, photoUrl: form.photoUrl?.trim() || null })
  }

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>{producer ? `Modifier ${producer.name}` : 'Nouveau producteur'}</h2>
      <Field label="Nom" error={err('name')}><input className="input" value={form.name} onChange={(e) => set({ name: e.target.value })} /></Field>
      <div className="form-row">
        <Field label="Village" error={err('village')}><input className="input" value={form.village} onChange={(e) => set({ village: e.target.value })} /></Field>
        <Field label="Commune" error={err('commune')}><input className="input" value={form.commune} onChange={(e) => set({ commune: e.target.value })} /></Field>
      </div>
      <Field label="Son histoire" error={err('story')} hint="Quelques phrases : affichées aux clients qui scannent un sac.">
        <textarea className="input" rows={3} value={form.story} onChange={(e) => set({ story: e.target.value })} />
      </Field>
      <Field label="Lien de la photo (facultatif)" error={err('photoUrl')}>
        <input className="input" type="url" value={form.photoUrl ?? ''} onChange={(e) => set({ photoUrl: e.target.value })} />
      </Field>
      {save.error instanceof ApiError && Object.keys(save.error.fieldErrors).length === 0 && <ErrorBox error={save.error} />}
      <div className="btn-row">
        <button type="button" className="btn btn-ghost" onClick={onDone}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={save.isPending}>Enregistrer</button>
      </div>
    </form>
  )
}
