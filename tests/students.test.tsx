import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import StudentsPage from '../src/features/students/StudentsPage';
import { getStudents } from '../src/features/students/students.service';
import type { Student } from '../src/types/api';

vi.mock('../src/features/students/students.service', () => ({
  getStudents: vi.fn(),
}));

const mockedGetStudents = vi.mocked(getStudents);
const students: Student[] = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    firstName: 'Valentina',
    lastName: 'Navarro',
    email: 'valentina.navarro@example.com',
    createdAt: '2026-01-05T10:00:00.000Z',
    updatedAt: '2026-01-05T10:00:00.000Z',
  },
];

describe('StudentsPage', () => {
  beforeEach(() => {
    mockedGetStudents.mockReset();
  });

  it('shows API data in the students table', async () => {
    mockedGetStudents.mockResolvedValue(students);
    render(<StudentsPage />);

    expect(await screen.findByRole('cell', { name: 'Valentina' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Navarro' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'valentina.navarro@example.com' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Nombre' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Apellido' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Correo electrónico' })).toBeInTheDocument();
  });

  it('shows loading and aborts the request on unmount', async () => {
    let requestSignal: AbortSignal | undefined;
    mockedGetStudents.mockImplementation((signal?: AbortSignal) => {
      requestSignal = signal;
      return new Promise<Student[]>(() => undefined);
    });
    const { unmount } = render(<StudentsPage />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    unmount();
    expect(requestSignal?.aborted).toBe(true);
  });

  it('shows a request error', async () => {
    mockedGetStudents.mockRejectedValue(new Error('No se pudieron cargar los estudiantes.'));
    render(<StudentsPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudieron cargar los estudiantes.',
    );
  });

  it('shows an empty state', async () => {
    mockedGetStudents.mockResolvedValue([]);
    render(<StudentsPage />);

    await waitFor(() => {
      expect(screen.getByText('No hay estudiantes registrados.')).toBeInTheDocument();
    });
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
