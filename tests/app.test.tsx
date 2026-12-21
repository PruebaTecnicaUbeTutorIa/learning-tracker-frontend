import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { getAnalyticsSummary } from '../src/features/analytics/analytics.service';
import type { AnalyticsSummary, Topic } from '../src/types/api';
import { getTopics } from '../src/features/topics/topics.service';

vi.mock('../src/features/analytics/analytics.service', () => ({
  getAnalyticsSummary: vi.fn(),
}));
vi.mock('../src/features/topics/topics.service', () => ({
  getTopics: vi.fn(),
}));

function renderApp(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App', () => {
  it('renders the introduction and semantic navigation with module links', () => {
    renderApp();

    expect(
      screen.getByRole('heading', { name: 'Seguimiento académico en un solo lugar' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Navegación principal' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Estudiantes' })).toHaveAttribute(
      'href',
      '/estudiantes',
    );
    expect(screen.getByRole('link', { name: 'Evaluaciones' })).toHaveAttribute(
      'href',
      '/evaluaciones',
    );
    expect(screen.getByRole('link', { name: 'Recomendaciones' })).toHaveAttribute(
      'href',
      '/recomendaciones',
    );
    expect(screen.getByRole('link', { name: 'Estadísticas' })).toHaveAttribute(
      'href',
      '/estadisticas',
    );
  });

  it('navigates to the analytics base page', async () => {
    vi.mocked(getAnalyticsSummary).mockReturnValue(new Promise<AnalyticsSummary>(() => undefined));
    vi.mocked(getTopics).mockReturnValue(new Promise<Topic[]>(() => undefined));
    const user = userEvent.setup();
    renderApp();

    const navigation = screen.getByRole('navigation', { name: 'Navegación principal' });
    await user.click(screen.getByRole('link', { name: 'Estadísticas' }));

    expect(navigation).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Estadísticas', level: 1 })).toBeInTheDocument();
  });
});
