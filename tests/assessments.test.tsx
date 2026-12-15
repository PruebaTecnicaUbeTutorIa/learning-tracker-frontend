import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AssessmentsPage from '../src/features/assessments/AssessmentsPage';
import { createAssessment, getAssessments } from '../src/features/assessments/assessments.service';
import { getStudents } from '../src/features/students/students.service';
import { getTopics } from '../src/features/topics/topics.service';
import { ApiHttpError } from '../src/services/http';
import type { Assessment, Student, Topic } from '../src/types/api';

vi.mock('../src/features/assessments/assessments.service', () => ({
  getAssessments: vi.fn(),
  createAssessment: vi.fn(),
}));

vi.mock('../src/features/students/students.service', () => ({
  getStudents: vi.fn(),
}));

vi.mock('../src/features/topics/topics.service', () => ({
  getTopics: vi.fn(),
}));

const mockedGetAssessments = vi.mocked(getAssessments);
const mockedCreateAssessment = vi.mocked(createAssessment);
const mockedGetStudents = vi.mocked(getStudents);
const mockedGetTopics = vi.mocked(getTopics);

const sampleStudent: Student = {
  id: '10000000-0000-4000-8000-000000000001',
  firstName: 'Valentina',
  lastName: 'Navarro',
  email: 'valentina.navarro@example.com',
  createdAt: '2026-01-05T10:00:00.000Z',
  updatedAt: '2026-01-05T10:00:00.000Z',
};

const sampleTopic: Topic = {
  id: '20000000-0000-4000-8000-000000000001',
  name: 'Variables y tipos de datos',
  description: 'Declaración de variables y uso de tipos de datos primitivos.',
  createdAt: '2026-01-01T09:00:00.000Z',
  updatedAt: '2026-01-01T09:00:00.000Z',
};

const baseAssessment: Assessment = {
  id: '30000000-0000-4000-8000-000000000001',
  studentId: sampleStudent.id,
  topicId: sampleTopic.id,
  score: 80,
  type: 'DIAGNOSTIC',
  createdAt: '2026-02-01T10:00:00.000Z',
  updatedAt: '2026-02-01T10:00:00.000Z',
  student: {
    id: sampleStudent.id,
    firstName: sampleStudent.firstName,
    lastName: sampleStudent.lastName,
    email: sampleStudent.email,
  },
  topic: {
    id: sampleTopic.id,
    name: sampleTopic.name,
    description: sampleTopic.description,
  },
};

describe('AssessmentsPage', () => {
  beforeEach(() => {
    mockedGetAssessments.mockReset();
    mockedCreateAssessment.mockReset();
    mockedGetStudents.mockReset();
    mockedGetTopics.mockReset();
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

  it('loads students and topics from API when opening the creation form', async () => {
    const user = userEvent.setup();
    mockedGetAssessments.mockResolvedValue([]);
    mockedGetStudents.mockResolvedValue([sampleStudent]);
    mockedGetTopics.mockResolvedValue([sampleTopic]);
    render(<AssessmentsPage />);

    await user.click(screen.getByRole('button', { name: 'Registrar evaluación' }));

    const studentSelect = await screen.findByLabelText('Estudiante');
    expect(studentSelect).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Valentina Navarro' })).toHaveValue(sampleStudent.id);
    expect(screen.getByRole('option', { name: 'Variables y tipos de datos' })).toHaveValue(
      sampleTopic.id,
    );
    expect(screen.getByRole('option', { name: 'Diagnóstica' })).toHaveValue('DIAGNOSTIC');
    expect(screen.getByRole('option', { name: 'Práctica' })).toHaveValue('PRACTICE');
    expect(screen.getByRole('option', { name: 'Refuerzo' })).toHaveValue('REINFORCEMENT');
  });

  it('validates required fields and score range before submitting', async () => {
    const user = userEvent.setup();
    mockedGetAssessments.mockResolvedValue([baseAssessment]);
    mockedGetStudents.mockResolvedValue([sampleStudent]);
    mockedGetTopics.mockResolvedValue([sampleTopic]);
    render(<AssessmentsPage />);

    await user.click(screen.getByRole('button', { name: 'Registrar evaluación' }));
    await screen.findByLabelText('Estudiante');

    await user.click(screen.getByRole('button', { name: 'Guardar evaluación' }));
    expect(screen.getByText('Selecciona un estudiante.')).toBeInTheDocument();
    expect(screen.getByText('Selecciona un tema.')).toBeInTheDocument();
    expect(screen.getByText('Selecciona un tipo de evaluación.')).toBeInTheDocument();
    expect(screen.getByText('Ingresa una calificación entre 0 y 100.')).toBeInTheDocument();
    expect(mockedCreateAssessment).not.toHaveBeenCalled();

    await user.selectOptions(screen.getByLabelText('Estudiante'), sampleStudent.id);
    await user.selectOptions(screen.getByLabelText('Tema'), sampleTopic.id);
    await user.selectOptions(screen.getByLabelText('Tipo de evaluación'), 'PRACTICE');
    const scoreInput = screen.getByLabelText('Calificación (0 a 100)');

    await user.type(scoreInput, '-1');
    await user.click(screen.getByRole('button', { name: 'Guardar evaluación' }));
    expect(
      screen.getByText('La calificación debe ser un número entero entre 0 y 100.'),
    ).toBeInTheDocument();

    await user.clear(scoreInput);
    await user.type(scoreInput, '101');
    await user.click(screen.getByRole('button', { name: 'Guardar evaluación' }));
    expect(
      screen.getByText('La calificación debe ser un número entero entre 0 y 100.'),
    ).toBeInTheDocument();

    await user.clear(scoreInput);
    await user.type(scoreInput, '85.5');
    await user.click(screen.getByRole('button', { name: 'Guardar evaluación' }));
    expect(
      screen.getByText('La calificación debe ser un número entero entre 0 y 100.'),
    ).toBeInTheDocument();
    expect(mockedCreateAssessment).not.toHaveBeenCalled();
  });

  it('accepts boundary score 0 on submit and closes on cancel', async () => {
    const user = userEvent.setup();
    const zeroAssessment: Assessment = {
      ...baseAssessment,
      id: '30000000-0000-4000-8000-000000000098',
      score: 0,
      type: 'REINFORCEMENT',
    };
    mockedGetAssessments
      .mockResolvedValueOnce([baseAssessment])
      .mockResolvedValueOnce([zeroAssessment, baseAssessment]);
    mockedGetStudents.mockResolvedValue([sampleStudent]);
    mockedGetTopics.mockResolvedValue([sampleTopic]);
    mockedCreateAssessment.mockResolvedValue(zeroAssessment);

    render(<AssessmentsPage />);
    await screen.findByRole('cell', { name: '80' });

    await user.click(screen.getByRole('button', { name: 'Registrar evaluación' }));
    await screen.findByLabelText('Estudiante');

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('heading', { name: 'Registrar evaluación' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Registrar evaluación' }));
    await screen.findByLabelText('Estudiante');

    await user.selectOptions(screen.getByLabelText('Estudiante'), sampleStudent.id);
    await user.selectOptions(screen.getByLabelText('Tema'), sampleTopic.id);
    await user.selectOptions(screen.getByLabelText('Tipo de evaluación'), 'REINFORCEMENT');
    await user.type(screen.getByLabelText('Calificación (0 a 100)'), '0');
    await user.click(screen.getByRole('button', { name: 'Guardar evaluación' }));

    expect(mockedCreateAssessment).toHaveBeenCalledWith(
      {
        studentId: sampleStudent.id,
        topicId: sampleTopic.id,
        type: 'REINFORCEMENT',
        score: 0,
      },
      expect.any(AbortSignal),
    );
    expect(await screen.findByRole('cell', { name: '0' })).toBeInTheDocument();
  });

  it('aborts an in-flight submission when unmounted', async () => {
    const user = userEvent.setup();
    let capturedSignal: AbortSignal | undefined;
    mockedGetAssessments.mockResolvedValue([baseAssessment]);
    mockedGetStudents.mockResolvedValue([sampleStudent]);
    mockedGetTopics.mockResolvedValue([sampleTopic]);
    mockedCreateAssessment.mockImplementation((_payload, signal) => {
      capturedSignal = signal;
      return new Promise<Assessment>(() => undefined);
    });

    const { unmount } = render(<AssessmentsPage />);
    await screen.findByRole('cell', { name: '80' });

    await user.click(screen.getByRole('button', { name: 'Registrar evaluación' }));
    await screen.findByLabelText('Estudiante');

    await user.selectOptions(screen.getByLabelText('Estudiante'), sampleStudent.id);
    await user.selectOptions(screen.getByLabelText('Tema'), sampleTopic.id);
    await user.selectOptions(screen.getByLabelText('Tipo de evaluación'), 'PRACTICE');
    await user.type(screen.getByLabelText('Calificación (0 a 100)'), '70');
    await user.click(screen.getByRole('button', { name: 'Guardar evaluación' }));

    expect(capturedSignal?.aborted).toBe(false);
    unmount();
    expect(capturedSignal?.aborted).toBe(true);
  });

  it('creates an assessment, prevents duplicate submit, shows confirmation, and reloads list', async () => {
    const user = userEvent.setup();
    const createdAssessment: Assessment = {
      ...baseAssessment,
      id: '30000000-0000-4000-8000-000000000099',
      score: 100,
      type: 'PRACTICE',
    };

    mockedGetAssessments
      .mockResolvedValueOnce([baseAssessment])
      .mockResolvedValueOnce([createdAssessment, baseAssessment]);
    mockedGetStudents.mockResolvedValue([sampleStudent]);
    mockedGetTopics.mockResolvedValue([sampleTopic]);

    let resolveCreate: ((value: Assessment) => void) | undefined;
    mockedCreateAssessment.mockImplementation(
      () =>
        new Promise<Assessment>((resolve) => {
          resolveCreate = resolve;
        }),
    );

    render(<AssessmentsPage />);
    await screen.findByRole('cell', { name: '80' });

    await user.click(screen.getByRole('button', { name: 'Registrar evaluación' }));
    await screen.findByLabelText('Estudiante');

    await user.selectOptions(screen.getByLabelText('Estudiante'), sampleStudent.id);
    await user.selectOptions(screen.getByLabelText('Tema'), sampleTopic.id);
    await user.selectOptions(screen.getByLabelText('Tipo de evaluación'), 'PRACTICE');
    await user.type(screen.getByLabelText('Calificación (0 a 100)'), '100');

    const submitButton = screen.getByRole('button', { name: 'Guardar evaluación' });
    await user.click(submitButton);

    const savingButton = screen.getByRole('button', { name: 'Guardando…' });
    expect(savingButton).toBeDisabled();
    await user.click(savingButton);
    expect(mockedCreateAssessment).toHaveBeenCalledTimes(1);
    expect(mockedCreateAssessment).toHaveBeenCalledWith(
      {
        studentId: sampleStudent.id,
        topicId: sampleTopic.id,
        type: 'PRACTICE',
        score: 100,
      },
      expect.any(AbortSignal),
    );

    resolveCreate?.(createdAssessment);

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Evaluación registrada correctamente.',
    );
    expect(screen.queryByRole('heading', { name: 'Registrar evaluación' })).not.toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: '100' })).toBeInTheDocument();
    expect(mockedGetAssessments).toHaveBeenCalledTimes(2);
  });

  it('shows API error and keeps form values without reloading on failure', async () => {
    const user = userEvent.setup();
    mockedGetAssessments.mockResolvedValue([baseAssessment]);
    mockedGetStudents.mockResolvedValue([sampleStudent]);
    mockedGetTopics.mockResolvedValue([sampleTopic]);
    mockedCreateAssessment.mockRejectedValue(new ApiHttpError(404, 'NOT_FOUND'));

    render(<AssessmentsPage />);
    await screen.findByRole('cell', { name: '80' });

    await user.click(screen.getByRole('button', { name: 'Registrar evaluación' }));
    await screen.findByLabelText('Estudiante');

    await user.selectOptions(screen.getByLabelText('Estudiante'), sampleStudent.id);
    await user.selectOptions(screen.getByLabelText('Tema'), sampleTopic.id);
    await user.selectOptions(screen.getByLabelText('Tipo de evaluación'), 'DIAGNOSTIC');
    await user.type(screen.getByLabelText('Calificación (0 a 100)'), '0');

    await user.click(screen.getByRole('button', { name: 'Guardar evaluación' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El estudiante o el tema seleccionado ya no existe.',
    );
    expect(screen.getByLabelText('Estudiante')).toHaveValue(sampleStudent.id);
    expect(screen.getByLabelText('Calificación (0 a 100)')).toHaveValue(0);
    expect(mockedGetAssessments).toHaveBeenCalledTimes(1);
  });
});
