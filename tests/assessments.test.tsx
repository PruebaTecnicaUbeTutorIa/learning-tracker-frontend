import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AssessmentsPage from '../src/features/assessments/AssessmentsPage';
import { getAssessments } from '../src/features/assessments/assessments.service';
import type { Assessment } from '../src/types/api';

vi.mock('../src/features/assessments/assessments.service', () => ({
  getAssessments: vi.fn(),
}));

const mockedGetAssessments = vi.mocked(getAssessments);
const baseAssessment: Assessment = {
  id: '30000000-0000-4000-8000-000000000001',
  studentId: '10000000-0000-4000-8000-000000000001',
  topicId: '20000000-0000-4000-8000-000000000001',
  score: 80,
  type: 'DIAGNOSTIC',
  createdAt: '2026-02-01T10:00:00.000Z',
  updatedAt: '2026-02-01T10:00:00.000Z',
  student: {
    id: '10000000-0000-4000-8000-000000000001',
    firstName: 'Valentina',
    lastName: 'Navarro',
    email: 'valentina.navarro@example.com',
  },
  topic: {
    id: '20000000-0000-4000-8000-000000000001',
    name: 'Variables y tipos de datos',
    description: 'Declaración de variables y uso de tipos de datos primitivos.',
  },
};

describe('AssessmentsPage', () => {
  beforeEach(() => {
    mockedGetAssessments.mockReset();
  });

  it('renders embedded student and topic data, localized types and dates', async () => {
    mockedGetAssessments.mockResolvedValue([
      baseAssessment,
      { ...baseAssessment, id: 'assessment-2', type: 'PRACTICE' },
      { ...baseAssessment, id: 'assessment-3', type: 'REINFORCEMENT' },
    ]);
    const { container } = render(<AssessmentsPage />);

    expect(await screen.findAllByRole('cell', { name: 'Valentina Navarro' })).toHaveLength(3);
    expect(screen.getAllByRole('cell', { name: 'Variables y tipos de datos' })).toHaveLength(3);
    expect(screen.getAllByRole('cell', { name: '80' })).toHaveLength(3);
    expect(screen.getByRole('cell', { name: 'Diagnóstica' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Práctica' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Refuerzo' })).toBeInTheDocument();
    expect(container.querySelector('time')).toHaveAttribute('datetime', '2026-02-01T10:00:00.000Z');
    expect(container.querySelector('time')).toHaveTextContent(/febrero de 2026/i);
  });

  it('shows loading', () => {
    mockedGetAssessments.mockReturnValue(new Promise<Assessment[]>(() => undefined));
    render(<AssessmentsPage />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando');
  });

  it('shows a request error', async () => {
    mockedGetAssessments.mockRejectedValue(new Error('No se pudieron cargar las evaluaciones.'));
    render(<AssessmentsPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudieron cargar las evaluaciones.',
    );
  });

  it('shows an empty state', async () => {
    mockedGetAssessments.mockResolvedValue([]);
    render(<AssessmentsPage />);

    await waitFor(() => {
      expect(screen.getByText('No hay evaluaciones registradas.')).toBeInTheDocument();
    });
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
