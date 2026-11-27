// Format Problem Details (RFC 9457) renvoyé par l'API en cas d'erreur.
export interface ProblemDetails {
  title?: string
  detail?: string
  status: number
  errors?: Record<string, string[]>
}

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string[]>

  constructor(problem: ProblemDetails) {
    super(problem.detail ?? problem.title ?? 'Une erreur est survenue.')
    this.status = problem.status
    this.fieldErrors = problem.errors ?? {}
  }

  fieldError(field: string): string | undefined {
    return this.fieldErrors[field]?.[0]
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  return 'Impossible de joindre le serveur. Vérifie ta connexion.'
}
