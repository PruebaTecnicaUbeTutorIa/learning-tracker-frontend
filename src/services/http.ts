const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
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

export async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { Accept: 'application/json' },
      signal,
    });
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
    const errorCode = isApiErrorBody(body) ? ` ${body.error.code}` : '';
    throw new Error(`La solicitud falló (${response.status}${errorCode}).`);
  }

  if (!hasData<T>(body)) {
    throw new Error('La respuesta del servidor no tiene un formato válido.');
  }

  return body.data;
}
