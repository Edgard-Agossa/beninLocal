import { ApiError, type ProblemDetails } from './problem'

const useMocks = import.meta.env.VITE_USE_MOCKS === 'true'
const TOKEN_KEY = 'beninlocal.token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

async function request<T>(method: Method, url: string, body?: unknown): Promise<T> {
  if (useMocks) {
    // Import dynamique : la maquette n'est jamais chargée quand on parle à la vraie API.
    const { handleMockRequest } = await import('../mocks/handlers')
    return handleMockRequest<T>(method, url, body, tokenStore.get())
  }

  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = tokenStore.get()
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch {
    throw new ApiError({ status: 0, detail: 'Impossible de joindre le serveur. Vérifie ta connexion.' })
  }

  if (!response.ok) {
    const problem = (await response.json().catch(() => ({}))) as Partial<ProblemDetails>
    throw new ApiError({ ...problem, status: response.status })
  }

  // 201 sans corps ou 204 No Content : rien à lire.
  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}

export const http = {
  get: <T>(url: string) => request<T>('GET', url),
  post: <T>(url: string, body?: unknown) => request<T>('POST', url, body),
  put: <T>(url: string, body: unknown) => request<T>('PUT', url, body),
  patch: (url: string, body?: unknown) => request<void>('PATCH', url, body),
  delete: (url: string) => request<void>('DELETE', url),
}

export function toQueryString(params: object): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value))
  }
  const text = search.toString()
  return text ? `?${text}` : ''
}
