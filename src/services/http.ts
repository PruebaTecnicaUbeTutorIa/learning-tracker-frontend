const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export class ApiHttpError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(status: number, code?: string) {
    const errorCode = code ? ` ${code}` : '';
    super(`La solicitud falló (${status}${errorCode}).`);
    this.name = 'ApiHttpError';
    this.status = status;
    this.code = code;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (!isRecord(value) || !isRecord(value.error)) {
    return false;
  }

  return typeof value.error.code === 'string' && typeof value.error.message === 'string';
}

function hasData<T>(value: unknown): value is { data: T } {
  return isRecord(value) && 'data' in value;
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, init);
  } catch (error: unknown) {
    if (isAbortError(error)) {
      throw error;
    }

    throw new Error('No se pudo conectar con el servidor. Inténtalo nuevamente.', {
      cause: error,
    });
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const errorCode = isApiErrorBody(body) ? body.error.code : undefined;
    throw new ApiHttpError(response.status, errorCode);
  }

  if (!hasData<T>(body)) {
    throw new Error('La respuesta del servidor no tiene un formato válido.');
  }

  return body.data;
}

export function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  return request<T>(path, {
    headers: { Accept: 'application/json' },
    signal,
  });
}

export function post<TResponse, TBody = unknown>(
  path: string,
  body: TBody,
  signal?: AbortSignal,
): Promise<TResponse> {
  return request<TResponse>(path, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal,
  });
}
