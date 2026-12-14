import { afterEach, describe, expect, it, vi } from 'vitest';
import { get } from '../src/services/http';

describe('HTTP service', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the data envelope and calls the configured API endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: [{ id: 'student-1' }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(get<Array<{ id: string }>>('/students')).resolves.toEqual([{ id: 'student-1' }]);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/api/students',
      expect.objectContaining({ headers: { Accept: 'application/json' } }),
    );
  });

  it('throws a useful Spanish error for an API error envelope', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: { code: 'INTERNAL_ERROR', message: 'Failure' } }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    await expect(get('/students')).rejects.toThrow('La solicitud falló (500 INTERNAL_ERROR).');
  });

  it('throws a useful Spanish error for a network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(get('/students')).rejects.toThrow(
      'No se pudo conectar con el servidor. Inténtalo nuevamente.',
    );
  });
});
