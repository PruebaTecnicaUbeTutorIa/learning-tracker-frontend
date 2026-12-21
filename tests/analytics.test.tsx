import { render, screen, within, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import AnalyticsPage from '../src/features/analytics/AnalyticsPage';
import { getAnalyticsSummary } from '../src/features/analytics/analytics.service';
import { getTopics } from '../src/features/topics/topics.service';
import type { AnalyticsSummary, Topic } from '../src/types/api';

vi.mock('../src/features/topics/topics.service', () => ({
  getTopics: vi.fn(),
}));

vi.mock('../src/features/analytics/analytics.service', () => ({
  getAnalyticsSummary: vi.fn(),
}));

const mockedGetTopics = vi.mocked(getTopics);
const mockedGetSummary = vi.mocked(getAnalyticsSummary);

const topics: Topic[] = [
  {
    id: 'topic-1',
    name: 'Matemáticas',
    description: 'Conceptos matemáticos',
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z',
  },
  {
    id: 'topic-2',
    name: 'Historia',
    description: 'Conceptos históricos',
    createdAt: '2026-01-02T10:00:00.000Z',
    updatedAt: '2026-01-02T10:00:00.000Z',
  },
];

const summary: AnalyticsSummary = {
  filters: {
    type: null,
    topicId: null,
  },
  lowScoreThreshold: 60,
  totalStudents: 12,
  totalTopics: 2,
  totalAssessments: 18,
  averageScore: 64.96,
  assessmentsBelowThreshold: 5,
  topicsBelowThreshold: 1,
  lowestAverageTopic: {
    id: 'topic-2',
    name: 'Historia',
    assessmentCount: 6,
    averageScore: 42.5,
  },
  topics: [
    {
      id: 'topic-1',
      name: 'Matemáticas',
      assessmentCount: 12,
      averageScore: 76.25,
    },
    {
      id: 'topic-2',
      name: 'Historia',
      assessmentCount: 6,
      averageScore: 42.5,
    },
  ],
};

function expectIndicator(label: string, value: string) {
  const definition = screen.getByText(label, { selector: 'dt' });
  const indicator = definition.closest('div');

  expect(indicator).not.toBeNull();
  expect(within(indicator!).getByText(value)).toBeInTheDocument();
}

describe('AnalyticsPage', () => {
  beforeEach(() => {
    mockedGetTopics.mockReset();
    mockedGetSummary.mockReset();

    mockedGetTopics.mockResolvedValue(topics);
  });

  it('shows loading', () => {
    mockedGetSummary.mockReturnValue(new Promise<AnalyticsSummary>(() => undefined));

    render(<AnalyticsPage />);

    expect(screen.getByText('Cargando estadísticas…')).toBeInTheDocument();
  });

  it('renders every general indicator', async () => {
    mockedGetSummary.mockResolvedValue(summary);

    render(<AnalyticsPage />);

    expect(await screen.findByText('Promedio general')).toBeInTheDocument();

    expectIndicator('Estudiantes', '12');
    expectIndicator('Temas', '2');
    expectIndicator('Evaluaciones', '18');
    expectIndicator('Promedio general', '64,96');
    expectIndicator('Evaluaciones con calificación inferior a 60', '5');
    expectIndicator('Temas con promedio inferior a 60', '1');
    expectIndicator('Tema con menor promedio', 'Historia — 42,5');
  });

  it('renders the topic breakdown in the order received', async () => {
    mockedGetSummary.mockResolvedValue(summary);

    render(<AnalyticsPage />);

    const table = await screen.findByRole('table', {
      name: 'Promedio por tema',
    });

    const rows = within(table).getAllByRole('row');

    expect(rows).toHaveLength(3);
    expect(rows[1]).toHaveTextContent('Matemáticas');
    expect(rows[1]).toHaveTextContent('76,25');
    expect(rows[2]).toHaveTextContent('Historia');
    expect(rows[2]).toHaveTextContent('42,5');
  });

  it('shows null averages as "Sin evaluaciones", never as zero', async () => {
    mockedGetSummary.mockResolvedValue({
      ...summary,
      averageScore: null,
      lowestAverageTopic: null,
      topics: [
        {
          ...summary.topics[0]!,
          assessmentCount: 0,
          averageScore: null,
        },
      ],
    });

    render(<AnalyticsPage />);

    expect(await screen.findByText('Promedio general')).toBeInTheDocument();

    expectIndicator('Promedio general', 'Sin evaluaciones');
    expectIndicator('Tema con menor promedio', 'Sin evaluaciones');

    const table = screen.getByRole('table', {
      name: 'Promedio por tema',
    });

    const row = within(table).getByRole('row', {
      name: /Matemáticas/,
    });

    const cells = within(row).getAllByRole('cell');

    expect(cells[1]).toHaveTextContent('Sin evaluaciones');
    expect(cells[1]).not.toHaveTextContent('0');
  });

  it('shows a real zero average as 0', async () => {
    mockedGetSummary.mockResolvedValue({
      ...summary,
      averageScore: 0,
      lowestAverageTopic: {
        ...summary.topics[0]!,
        averageScore: 0,
      },
      topics: [
        {
          ...summary.topics[0]!,
          averageScore: 0,
        },
      ],
    });

    render(<AnalyticsPage />);

    expect(await screen.findByText('Promedio general')).toBeInTheDocument();

    expectIndicator('Promedio general', '0');
    expectIndicator('Tema con menor promedio', 'Matemáticas — 0');

    const table = screen.getByRole('table', {
      name: 'Promedio por tema',
    });

    const row = within(table).getByRole('row', {
      name: /Matemáticas/,
    });

    const cells = within(row).getAllByRole('cell');

    expect(cells[0]).toHaveTextContent('12');
    expect(cells[1]).toHaveTextContent(/^0$/);
  });

  it('shows an error when the summary request fails', async () => {
    mockedGetSummary.mockRejectedValue(new Error('Error al cargar estadísticas'));

    render(<AnalyticsPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Error al cargar estadísticas');
  });

  it('shows an empty state when there are no topics', async () => {
    mockedGetSummary.mockResolvedValue({
      ...summary,
      topics: [],
    });

    render(<AnalyticsPage />);

    expect(
      await screen.findByText('No hay temas disponibles para mostrar estadísticas.'),
    ).toBeInTheDocument();

    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('requests the summary filtered by type', async () => {
    const user = userEvent.setup();

    mockedGetSummary.mockResolvedValue(summary);

    render(<AnalyticsPage />);

    await waitFor(() => {
      expect(mockedGetSummary).toHaveBeenLastCalledWith({}, expect.any(AbortSignal));
    });

    const typeSelect = screen.getByRole('combobox', {
      name: 'Tipo de evaluación',
    });

    await user.selectOptions(typeSelect, 'PRACTICE');

    await waitFor(() => {
      expect(mockedGetSummary).toHaveBeenLastCalledWith(
        { type: 'PRACTICE' },
        expect.any(AbortSignal),
      );
    });
  });

  it('requests the summary filtered by topic', async () => {
    const user = userEvent.setup();

    mockedGetSummary.mockResolvedValue(summary);

    render(<AnalyticsPage />);

    await screen.findByRole('option', { name: 'Historia' });

    const topicSelect = screen.getByRole('combobox', {
      name: 'Tema',
    });

    await user.selectOptions(topicSelect, 'topic-2');

    await waitFor(() => {
      expect(mockedGetSummary).toHaveBeenLastCalledWith(
        { topicId: 'topic-2' },
        expect.any(AbortSignal),
      );
    });
  });

  it('requests the summary with both type and topic filters', async () => {
    const user = userEvent.setup();

    mockedGetSummary.mockResolvedValue(summary);

    render(<AnalyticsPage />);

    await screen.findByRole('option', { name: 'Historia' });

    const typeSelect = screen.getByRole('combobox', {
      name: 'Tipo de evaluación',
    });

    const topicSelect = screen.getByRole('combobox', {
      name: 'Tema',
    });

    await user.selectOptions(typeSelect, 'PRACTICE');
    await user.selectOptions(topicSelect, 'topic-2');

    await waitFor(() => {
      expect(mockedGetSummary).toHaveBeenLastCalledWith(
        { type: 'PRACTICE', topicId: 'topic-2' },
        expect.any(AbortSignal),
      );
    });
  });
});
