import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import RecommendationsPage from '../src/features/recommendations/RecommendationsPage';
import { getStudents } from '../src/features/students/students.service';
import type { Student } from '../src/types/api';

vi.mock('../src/features/students/students.service', () => ({
  getStudents: vi.fn(),
}));

const mockedGetStudents = vi.mocked(getStudents);
const student: Student = {
  id: '10000000-0000-4000-8000-000000000001',
  firstName: 'Valentina',
  lastName: 'Navarro',
  email: 'valentina.navarro@example.com',
  createdAt: '2026-01-05T10:00:00.000Z',
  updatedAt: '2026-01-05T10:00:00.000Z',
};

describe('RecommendationsPage', () => {
  beforeEach(() => {
    mockedGetStudents.mockReset();
  });

  it('populates only the student selector and keeps the base empty state', async () => {
    const user = userEvent.setup();
    mockedGetStudents.mockResolvedValue([student]);
    render(<RecommendationsPage />);

    const selector = await screen.findByRole('combobox', { name: 'Estudiante' });
    expect(screen.getByRole('option', { name: 'Valentina Navarro' })).toHaveValue(student.id);
    expect(
      screen.getByText('Selecciona un estudiante para consultar sus recomendaciones.'),
    ).toBeInTheDocument();

    await user.selectOptions(selector, student.id);
    expect(selector).toHaveValue(student.id);
  });

  it('shows loading', () => {
    mockedGetStudents.mockReturnValue(new Promise<Student[]>(() => undefined));
    render(<RecommendationsPage />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando');
  });

  it('shows a request error', async () => {
    mockedGetStudents.mockRejectedValue(new Error('No se pudieron cargar los estudiantes.'));
    render(<RecommendationsPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudieron cargar los estudiantes.',
    );
  });

  it('shows an empty state when no students are available', async () => {
    mockedGetStudents.mockResolvedValue([]);
    render(<RecommendationsPage />);

    await waitFor(() => {
      expect(screen.getByText('No hay estudiantes disponibles.')).toBeInTheDocument();
    });
  });
});
