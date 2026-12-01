// Único ponto do front que chama `fetch`.
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const TIMEOUT_MS = 10_000
// O envio de um arquivo pode demorar mais numa conexão lenta.
const UPLOAD_TIMEOUT_MS = 60_000

export const NETWORK_ERROR_MESSAGE =
  'Não foi possível conectar ao servidor. Tente novamente.'
export const SERVER_ERROR_MESSAGE =
  'Algo deu errado no servidor. Tente novamente.'

export class ApiError extends Error {
  /** `0` quando não houve resposta: rede, CORS ou tempo limite. */
  status: number
  fieldErrors: Record<string, string>

  constructor(
    status: number,
    message: string,
    fieldErrors: Record<string, string> = {},
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

// Nos erros de validação, a API manda uma lista de "campo: mensagem".
function toApiError(status: number, body: unknown): ApiError {
  if (status >= 500) return new ApiError(status, SERVER_ERROR_MESSAGE)

  const message = (body as { message?: unknown } | null)?.message

  if (Array.isArray(message) && message.length > 0) {
    const fieldErrors: Record<string, string> = {}
    const messages = message.map((item) => {
      const [, field, text] = String(item).match(/^(\w+): (.+)$/) ?? []
      if (!field) return String(item)
      fieldErrors[field] ??= text
      return text
    })
    return new ApiError(status, messages[0], fieldErrors)
  }

  return new ApiError(
    status,
    typeof message === 'string' ? message : SERVER_ERROR_MESSAGE,
  )
}

/** Endereço completo de um recurso da API, como o arquivo de uma imagem. */
export const apiUrl = (path: string) => `${BASE_URL}${path}`

type RequestOptions = {
  method?: 'GET' | 'POST' | 'DELETE'
  body?: unknown
  token?: string
}

export async function request<T>(
  path: string,
  { method = 'GET', body, token }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {}
  // No `FormData`, o navegador define o `Content-Type`, com o separador.
  const isForm = body instanceof FormData
  if (body !== undefined && !isForm) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(apiUrl(path), {
      method,
      headers,
      body: isForm || body === undefined ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(isForm ? UPLOAD_TIMEOUT_MS : TIMEOUT_MS),
    })
  } catch {
    throw new ApiError(0, NETWORK_ERROR_MESSAGE)
  }

  if (response.status === 204) return undefined as T

  const data: unknown = await response.json().catch(() => null)

  if (!response.ok) throw toApiError(response.status, data)
  if (data === null) throw new ApiError(response.status, SERVER_ERROR_MESSAGE)

  return data as T
}
