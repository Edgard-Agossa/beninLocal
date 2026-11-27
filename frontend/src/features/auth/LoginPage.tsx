import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { api } from '../../api/endpoints'
import { ApiError } from '../../api/problem'
import { MOCK_ADMIN_PHONE, MOCK_CODE } from '../../mocks/constants'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Field } from '../../shared/ui/Field'
import { useAuth } from './useAuth'

const useMocks = import.meta.env.VITE_USE_MOCKS === 'true'

// Connexion en deux étapes : le numéro, puis le code reçu par SMS.
export function LoginPage() {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const returnTo = params.get('retour') ?? '/'

  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState<'phone' | 'code'>('phone')

  const requestCode = useMutation({ mutationFn: api.auth.requestCode, onSuccess: () => setStep('code') })
  const login = useMutation({
    mutationFn: api.auth.login,
    onSuccess: (result) => {
      signIn(result.accessToken, result.user)
      navigate(returnTo, { replace: true })
    },
  })

  if (user) return <Navigate to={returnTo} replace />

  const currentError = step === 'phone' ? requestCode.error : login.error
  const fieldError = (field: string) => (currentError instanceof ApiError ? currentError.fieldError(field) : undefined)
  const hasFieldErrors = currentError instanceof ApiError && Object.keys(currentError.fieldErrors).length > 0

  function submit(e: FormEvent) {
    e.preventDefault()
    if (step === 'phone') requestCode.mutate(phone)
    else login.mutate({ phone, code })
  }

  return (
    <div className="page page-narrow">
      <form className="card form" onSubmit={submit} noValidate>
        <h1>Connexion</h1>

        {step === 'phone' ? (
          <Field label="Numéro de téléphone" error={fieldError('phone')} hint="Format : 01 XX XX XX XX">
            <input className="input" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoFocus />
          </Field>
        ) : (
          <>
            <p>Un code a été envoyé au <strong>{phone}</strong>. <button type="button" className="link" onClick={() => setStep('phone')}>Modifier</button></p>
            <Field label="Code reçu par SMS" error={fieldError('code')}>
              <input className="input input-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} autoFocus />
            </Field>
          </>
        )}

        {currentError && !hasFieldErrors && <ErrorBox error={currentError} />}

        <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={requestCode.isPending || login.isPending}>
          {step === 'phone' ? 'Recevoir un code' : 'Se connecter'}
        </button>

        {useMocks && (
          <p className="dev-hint">
            Mode maquette : n'importe quel numéro, code <strong>{MOCK_CODE}</strong>. Le numéro <strong>{MOCK_ADMIN_PHONE}</strong> ouvre l'espace admin.
          </p>
        )}
      </form>
    </div>
  )
}
