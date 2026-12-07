import { type ApiErrorCode, apiErrorResponseSchema, CORRELATION_ID_HEADER } from '@eah/contracts';
import type { z } from 'zod';

/** Typed error for failed API calls. `message` is the API's safe, user-facing message. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode | 'NETWORK_ERROR' | 'INVALID_RESPONSE',
    message: string,
    readonly correlationId: string | null = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const API_BASE_PATH = '/api/v1';

async function toApiError(response: Response): Promise<ApiError> {
  const correlationId = response.headers.get(CORRELATION_ID_HEADER);
  const body: unknown = await response.json().catch(() => null);
  const parsed = apiErrorResponseSchema.safeParse(body);
  if (parsed.success) {
    const { code, message } = parsed.data.error;
    return new ApiError(response.status, code, message, parsed.data.error.correlationId);
  }
  return new ApiError(
    response.status,
    'INTERNAL_ERROR',
    'Falha ao comunicar com a API.',
    correlationId,
  );
}

/** Sends the request through the same-origin proxy; the session cookie is HttpOnly. */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_PATH}${path}`, {
      ...init,
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError(0, 'NETWORK_ERROR', 'Não foi possível conectar à API.');
  }
  if (
    response.status === 401 &&
    typeof window !== 'undefined' &&
    !window.location.pathname.startsWith('/login')
  ) {
    const next = encodeURIComponent(window.location.pathname);
    window.location.assign(`/login?next=${next}`);
  }
  if (!response.ok) {
    throw await toApiError(response);
  }
  return response;
}

/** Fetches JSON and validates it against the shared contract (never trust responses blindly). */
export async function apiGet<TSchema extends z.ZodType>(
  path: string,
  schema: TSchema,
  signal?: AbortSignal,
): Promise<z.output<TSchema>> {
  const response = await apiFetch(path, signal ? { signal } : {});
  const parsed = schema.safeParse(await response.json());
  if (!parsed.success) {
    throw new ApiError(
      response.status,
      'INVALID_RESPONSE',
      'Resposta da API em formato inesperado.',
    );
  }
  return parsed.data;
}

export async function apiPost(path: string, body: unknown): Promise<Response> {
  return apiFetch(path, { method: 'POST', body: JSON.stringify(body) });
}

/** Sends a write request and validates the JSON response against the shared contract. */
export async function apiSend<TSchema extends z.ZodType>(
  method: 'POST' | 'PUT' | 'DELETE',
  path: string,
  schema: TSchema,
  body?: unknown,
): Promise<z.output<TSchema>> {
  const response = await apiFetch(
    path,
    body === undefined ? { method } : { method, body: JSON.stringify(body) },
  );
  const parsed = schema.safeParse(await response.json().catch(() => null));
  if (!parsed.success) {
    throw new ApiError(
      response.status,
      'INVALID_RESPONSE',
      'Resposta da API em formato inesperado.',
    );
  }
  return parsed.data;
}
