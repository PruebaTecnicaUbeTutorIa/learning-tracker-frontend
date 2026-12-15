import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import RecommendationsPage from '../src/features/recommendations/RecommendationsPage';
import { getStudentRecommendations } from '../src/features/recommendations/recommendations.service';
import { getStudents } from '../src/features/students/students.service';
import type { Student, StudentRecommendations } from '../src/types/api';

vi.mock('../src/features/students/students.service', () => ({
  getStudents: vi.fn(),
}));

vi.mock('../src/features/recommendations/recommendations.service', () => ({
  getStudentRecommendations: vi.fn(),
}));

const mockedGetStudents = vi.mocked(getStudents);
const mockedGetRecommendations = vi.mocked(getStudentRecommendations);
const student: Student = {
  id: '10000000-0000-4000-8000-000000000001',
  firstName: 'Valentina',
  lastName: 'Navarro',
  email: 'valentina.navarro@example.com',
  createdAt: '2026-01-05T10:00:00.000Z',
  updatedAt: '2026-01-05T10:00:00.000Z',
};

const secondStudent: Student = {
  ...student,
  id: '10000000-0000-4000-8000-000000000002',
  firstName: 'Camila',
  lastName: 'Duarte',
  email: 'camila.duarte@example.com',
};

const recommendations: StudentRecommendations = {
  studentId: student.id,
  topics: [
    {
      topicId: 't1',
      topicName: 'Variables y tipos de datos',
      assessmentCount: 2,
      average: 40,
      level: 'NEEDS_REINFORCEMENT',
      levelLabel: 'Requiere refuerzo',
      recommendation: 'Revisar los fundamentos del tema y realizar ejercicios guiados.',
    },
    {
      topicId: 't2',
      topicName: 'Operadores',
      assessmentCount: 1,
      average: 66.67,
      level: 'NEEDS_PRACTICE',
      levelLabel: 'Requiere práctica',
      recommendation: 'Realizar actividades adicionales para consolidar los conocimientos.',
    },
    {
      topicId: 't3',
      topicName: 'Estructuras condicionales',
      assessmentCount: 3,
      average: 100,
      level: 'ADEQUATE_MASTERY',
      levelLabel: 'Dominio adecuado',
      recommendation: 'Continuar con actividades de mayor complejidad.',
    },
    {
      topicId: 't4',
      topicName: 'Funciones',
      assessmentCount: 0,
      average: null,
      level: 'NO_EVIDENCE',
      levelLabel: 'Sin evidencia',
      recommendation: 'Realizar una evaluación diagnóstica para identificar el nivel inicial.',
    },
  ],
};

describe('RecommendationsPage', () => {
  beforeEach(() => {
    mockedGetStudents.mockReset();
    mockedGetRecommendations.mockReset();
  });

  it('populates the student selector and shows the initial state', async () => {
    const user = userEvent.setup();
    mockedGetStudents.mockResolvedValue([student]);
    mockedGetRecommendations.mockReturnValue(new Promise<StudentRecommendations>(() => undefined));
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

  it('does not request recommendations before a student is selected', async () => {
    mockedGetStudents.mockResolvedValue([student]);
    render(<RecommendationsPage />);

    await screen.findByRole('combobox', { name: 'Estudiante' });
    expect(mockedGetRecommendations).not.toHaveBeenCalled();
  });

  it('requests and shows every topic with level, average and recommendation', async () => {
    const user = userEvent.setup();
    mockedGetStudents.mockResolvedValue([student]);
    mockedGetRecommendations.mockResolvedValue(recommendations);
    render(<RecommendationsPage />);

    await user.selectOptions(
      await screen.findByRole('combobox', { name: 'Estudiante' }),
      student.id,
    );

    const table = await screen.findByRole('table', { name: 'Recomendaciones por tema' });
    expect(mockedGetRecommendations).toHaveBeenCalledWith(student.id, expect.any(AbortSignal));
    expect(within(table).getAllByRole('row')).toHaveLength(5);
    expect(within(table).getByText('Requiere refuerzo')).toBeInTheDocument();
    expect(within(table).getByText('Requiere práctica')).toBeInTheDocument();
    expect(within(table).getByText('Dominio adecuado')).toBeInTheDocument();
    expect(within(table).getByText('Sin evidencia')).toBeInTheDocument();
    expect(
      within(table).getByText('Revisar los fundamentos del tema y realizar ejercicios guiados.'),
    ).toBeInTheDocument();
    expect(within(table).getByText('66,67')).toBeInTheDocument();
  });

  it('shows a null average as "Sin evaluaciones", never as zero', async () => {
    const user = userEvent.setup();
    mockedGetStudents.mockResolvedValue([student]);
    mockedGetRecommendations.mockResolvedValue(recommendations);
    render(<RecommendationsPage />);

    await user.selectOptions(
      await screen.findByRole('combobox', { name: 'Estudiante' }),
      student.id,
    );

    const row = (await screen.findByRole('row', { name: /Funciones/ })) as HTMLElement;
    expect(within(row).getByText('Sin evaluaciones')).toBeInTheDocument();
    const cells = within(row).getAllByRole('cell');
    expect(cells[0]).toHaveTextContent('0');
    expect(cells[1]).toHaveTextContent('Sin evaluaciones');
    expect(cells[1]).not.toHaveTextContent(/^0$/);
    expect(
      within(row).getByText(
        'Realizar una evaluación diagnóstica para identificar el nivel inicial.',
      ),
    ).toBeInTheDocument();
  });

  it('shows a real zero average as 0', async () => {
    const user = userEvent.setup();
    mockedGetStudents.mockResolvedValue([student]);
    mockedGetRecommendations.mockResolvedValue({
      studentId: student.id,
      topics: [
        {
          ...recommendations.topics[0]!,
          assessmentCount: 1,
          average: 0,
        },
      ],
    });
    render(<RecommendationsPage />);

    await user.selectOptions(
      await screen.findByRole('combobox', { name: 'Estudiante' }),
      student.id,
    );

    const row = await screen.findByRole('row', { name: /Variables/ });
    expect(within(row).getByText('0')).toBeInTheDocument();
  });

  it('shows loading while recommendations are requested', async () => {
    const user = userEvent.setup();
    mockedGetStudents.mockResolvedValue([student]);
    mockedGetRecommendations.mockReturnValue(new Promise<StudentRecommendations>(() => undefined));
    render(<RecommendationsPage />);

    await user.selectOptions(
      await screen.findByRole('combobox', { name: 'Estudiante' }),
      student.id,
    );

    expect(await screen.findByText('Cargando recomendaciones…')).toBeInTheDocument();
    expect(
      screen.queryByText('Selecciona un estudiante para consultar sus recomendaciones.'),
    ).not.toBeInTheDocument();
  });

  it('shows an error when the recommendations request fails', async () => {
    const user = userEvent.setup();
    mockedGetStudents.mockResolvedValue([student]);
    mockedGetRecommendations.mockRejectedValue(new Error('La solicitud falló (404 NOT_FOUND).'));
    render(<RecommendationsPage />);

    await user.selectOptions(
      await screen.findByRole('combobox', { name: 'Estudiante' }),
      student.id,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La solicitud falló (404 NOT_FOUND).',
    );
  });

  it('shows an empty state when the response has no topics', async () => {
    const user = userEvent.setup();
    mockedGetStudents.mockResolvedValue([student]);
    mockedGetRecommendations.mockResolvedValue({ studentId: student.id, topics: [] });
    render(<RecommendationsPage />);

    await user.selectOptions(
      await screen.findByRole('combobox', { name: 'Estudiante' }),
      student.id,
    );

    expect(
      await screen.findByText('No hay temas disponibles para generar recomendaciones.'),
    ).toBeInTheDocument();
  });

  it('clears previous results and ignores stale responses when the student changes', async () => {
    const user = userEvent.setup();
    let resolveFirst: (value: StudentRecommendations) => void = () => undefined;
    const secondResult: StudentRecommendations = {
      studentId: secondStudent.id,
      topics: [{ ...recommendations.topics[2]!, topicName: 'Tema de Camila' }],
    };
    mockedGetStudents.mockResolvedValue([student, secondStudent]);
    mockedGetRecommendations.mockImplementation((id) =>
      id === student.id
        ? new Promise<StudentRecommendations>((resolve) => {
            resolveFirst = resolve;
          })
        : Promise.resolve(secondResult),
    );
    render(<RecommendationsPage />);

    const selector = await screen.findByRole('combobox', { name: 'Estudiante' });
    await user.selectOptions(selector, student.id);
    await user.selectOptions(selector, secondStudent.id);

    expect(await screen.findByText('Tema de Camila')).toBeInTheDocument();

    resolveFirst(recommendations);
    await waitFor(() => {
      expect(screen.queryByText('Variables y tipos de datos')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Tema de Camila')).toBeInTheDocument();
    expect(mockedGetRecommendations).toHaveBeenLastCalledWith(
      secondStudent.id,
      expect.any(AbortSignal),
    );
  });

  it('removes the previous student results while the next ones load', async () => {
    const user = userEvent.setup();
    mockedGetStudents.mockResolvedValue([student, secondStudent]);
    mockedGetRecommendations.mockImplementation((id) =>
      id === student.id
        ? Promise.resolve(recommendations)
        : new Promise<StudentRecommendations>(() => undefined),
    );
    render(<RecommendationsPage />);

    const selector = await screen.findByRole('combobox', { name: 'Estudiante' });
    await user.selectOptions(selector, student.id);
    await screen.findByRole('table', { name: 'Recomendaciones por tema' });

    await user.selectOptions(selector, secondStudent.id);

    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(await screen.findByText('Cargando recomendaciones…')).toBeInTheDocument();
  });
});
