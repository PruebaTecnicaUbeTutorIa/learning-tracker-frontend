import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiHttpError, get, post } from '../src/services/http';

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

  it('sends a JSON body on POST and returns the data envelope', async () => {
    const payload = {
      studentId: '10000000-0000-4000-8000-000000000001',
      topicId: '20000000-0000-4000-8000-000000000001',
      score: 90,
      type: 'PRACTICE',
    };
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { id: 'assessment-1', ...payload } }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(post('/assessments', payload)).resolves.toEqual({
      id: 'assessment-1',
      ...payload,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/api/assessments',
      expect.objectContaining({
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }),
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

    const request = get('/students');
    await expect(request).rejects.toThrow('La solicitud falló (500 INTERNAL_ERROR).');
    await expect(request).rejects.toBeInstanceOf(ApiHttpError);
  });

  it('throws a useful Spanish error for a network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(get('/students')).rejects.toThrow(
      'No se pudo conectar con el servidor. Inténtalo nuevamente.',
    );
  });
});
