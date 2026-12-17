import { afterEach, describe, expect, it, vi } from 'vitest';
import { searchStudents } from '../src/features/students/students.service';

describe('students service', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('requests the students endpoint with the encoded search query', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const controller = new AbortController();

    await expect(searchStudents('Valentina Navarro & 100%', controller.signal)).resolves.toEqual(
      [],
    );
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/api/students?search=Valentina%20Navarro%20%26%20100%25',
      {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      },
    );
  });
});
