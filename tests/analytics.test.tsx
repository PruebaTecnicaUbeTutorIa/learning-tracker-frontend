import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AnalyticsPage from '../src/features/analytics/AnalyticsPage';
import { getAnalyticsSummary } from '../src/features/analytics/analytics.service';
import type { AnalyticsSummary, Topic } from '../src/types/api';
import { getTopics } from '../src/features/topics/topics.service';

vi.mock('../src/features/topics/topics.service', () => ({
  getTopics: vi.fn(),
}));

const mockedGetTopics = vi.mocked(getTopics);

vi.mock('../src/features/analytics/analytics.service', () => ({
  getAnalyticsSummary: vi.fn(),
}));

const mockedGetSummary = vi.mocked(getAnalyticsSummary);

describe('AnalyticsPage', () => {
  it('renders the heading and the loading state', () => {
    mockedGetSummary.mockReturnValue(new Promise<AnalyticsSummary>(() => undefined));
    mockedGetTopics.mockReturnValue(new Promise<Topic[]>(() => undefined));
    render(<AnalyticsPage />);

    expect(screen.getByRole('heading', { name: 'Estadísticas', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Cargando estadísticas…')).toBeInTheDocument();
  });
});
