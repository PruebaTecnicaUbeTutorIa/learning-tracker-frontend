import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import StudentsPage from '../src/features/students/StudentsPage';
import { getStudents, searchStudents } from '../src/features/students/students.service';
import type { Student } from '../src/types/api';

vi.mock('../src/features/students/students.service', () => ({
  getStudents: vi.fn(),
  searchStudents: vi.fn(),
}));

const mockedGetStudents = vi.mocked(getStudents);
const mockedSearchStudents = vi.mocked(searchStudents);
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

const camila: Student = {
  ...students[0],
  id: '10000000-0000-4000-8000-000000000002',
  firstName: 'Camila',
  lastName: 'Duarte',
  email: 'camila.duarte@example.com',
};

const mateo: Student = {
  ...students[0],
  id: '10000000-0000-4000-8000-000000000003',
  firstName: 'Mateo',
  lastName: 'Ruiz',
  email: 'mateo.ruiz@example.com',
};

describe('StudentsPage', () => {
  beforeEach(() => {
    mockedGetStudents.mockReset();
    mockedSearchStudents.mockReset();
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

  it('renders an accessible search field and the initial result count', async () => {
    mockedGetStudents.mockResolvedValue(students);
    render(<StudentsPage />);

    const searchInput = screen.getByRole('searchbox', { name: 'Buscar estudiantes' });
    expect(searchInput).toHaveAttribute('type', 'search');
    expect(searchInput).toHaveValue('');
    expect(await screen.findByRole('cell', { name: 'Valentina' })).toBeInTheDocument();
    expect(screen.getByText('1 estudiante encontrado.')).toBeInTheDocument();
  });

  it('searches through the API after a debounce and updates the results and count', async () => {
    mockedGetStudents.mockResolvedValue(students);
    mockedSearchStudents.mockResolvedValue([camila, mateo]);
    render(<StudentsPage />);

    await screen.findByRole('cell', { name: 'Valentina' });
    const searchInput = screen.getByRole('searchbox', { name: 'Buscar estudiantes' });

    fireEvent.change(searchInput, { target: { value: 'a' } });
    expect(screen.getByRole('status')).toHaveTextContent('Cargando');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: '  ma  ' } });
    expect(mockedSearchStudents).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(mockedSearchStudents).toHaveBeenCalledTimes(1);
    });
    expect(mockedSearchStudents).toHaveBeenCalledWith('ma', expect.any(AbortSignal));

    expect(await screen.findByRole('cell', { name: 'Camila' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Mateo' })).toBeInTheDocument();
    expect(screen.queryByRole('cell', { name: 'Valentina' })).not.toBeInTheDocument();
    expect(screen.getByText('2 estudiantes encontrados.')).toBeInTheDocument();
  });

  it('shows a no-results message when the search has no matches', async () => {
    mockedGetStudents.mockResolvedValue(students);
    mockedSearchStudents.mockResolvedValue([]);
    render(<StudentsPage />);

    await screen.findByRole('cell', { name: 'Valentina' });
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar estudiantes' }), {
      target: { value: 'zzz' },
    });

    expect(
      await screen.findByText('No se encontraron estudiantes para "zzz".'),
    ).toBeInTheDocument();
    expect(screen.getByText('0 estudiantes encontrados.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.queryByText('No hay estudiantes registrados.')).not.toBeInTheDocument();
  });

  it('restores the full student list when the search field is cleared', async () => {
    mockedGetStudents.mockResolvedValue(students);
    mockedSearchStudents.mockResolvedValue([camila]);
    render(<StudentsPage />);

    await screen.findByRole('cell', { name: 'Valentina' });
    const searchInput = screen.getByRole('searchbox', { name: 'Buscar estudiantes' });
    fireEvent.change(searchInput, { target: { value: 'camila' } });

    expect(await screen.findByRole('cell', { name: 'Camila' })).toBeInTheDocument();
    expect(mockedGetStudents).toHaveBeenCalledTimes(1);

    fireEvent.change(searchInput, { target: { value: '' } });

    expect(await screen.findByRole('cell', { name: 'Valentina' })).toBeInTheDocument();
    await waitFor(() => {
      expect(mockedGetStudents).toHaveBeenCalledTimes(2);
    });
    expect(screen.queryByRole('cell', { name: 'Camila' })).not.toBeInTheDocument();
    expect(screen.getByText('1 estudiante encontrado.')).toBeInTheDocument();
  });

  it('shows loading during a search and aborts the request on unmount', async () => {
    mockedGetStudents.mockResolvedValue(students);
    let searchSignal: AbortSignal | undefined;
    mockedSearchStudents.mockImplementation((_search, signal) => {
      searchSignal = signal;
      return new Promise<Student[]>(() => undefined);
    });
    const { unmount } = render(<StudentsPage />);

    await screen.findByRole('cell', { name: 'Valentina' });
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar estudiantes' }), {
      target: { value: 'camila' },
    });

    expect(screen.getByRole('status')).toHaveTextContent('Cargando');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    await waitFor(() => {
      expect(mockedSearchStudents).toHaveBeenCalledTimes(1);
    });
    expect(searchSignal?.aborted).toBe(false);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando');

    unmount();
    expect(searchSignal?.aborted).toBe(true);
  });

  it('aborts the previous search when the term changes', async () => {
    mockedGetStudents.mockResolvedValue(students);
    const signals: Array<AbortSignal | undefined> = [];
    mockedSearchStudents.mockImplementation((_search, signal) => {
      signals.push(signal);
      return new Promise<Student[]>(() => undefined);
    });
    render(<StudentsPage />);

    await screen.findByRole('cell', { name: 'Valentina' });
    const searchInput = screen.getByRole('searchbox', { name: 'Buscar estudiantes' });

    fireEvent.change(searchInput, { target: { value: 'camila' } });
    await waitFor(() => {
      expect(mockedSearchStudents).toHaveBeenCalledTimes(1);
    });
    expect(signals[0]?.aborted).toBe(false);

    fireEvent.change(searchInput, { target: { value: 'mateo' } });
    await waitFor(() => {
      expect(mockedSearchStudents).toHaveBeenCalledTimes(2);
    });
    expect(mockedSearchStudents).toHaveBeenLastCalledWith('mateo', expect.any(AbortSignal));
    expect(signals[0]?.aborted).toBe(true);
    expect(signals[1]?.aborted).toBe(false);
  });

  it('shows an error when a search fails', async () => {
    mockedGetStudents.mockResolvedValue(students);
    mockedSearchStudents.mockRejectedValue(new Error('No se pudo realizar la búsqueda.'));
    render(<StudentsPage />);

    await screen.findByRole('cell', { name: 'Valentina' });
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar estudiantes' }), {
      target: { value: 'camila' },
    });

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo realizar la búsqueda.');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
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
