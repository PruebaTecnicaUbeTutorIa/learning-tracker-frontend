import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from '../src/App';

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
    const user = userEvent.setup();
    renderApp();

    const navigation = screen.getByRole('navigation', { name: 'Navegación principal' });
    await user.click(screen.getByRole('link', { name: 'Estadísticas' }));

    expect(navigation).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Estadísticas', level: 1 })).toBeInTheDocument();
    expect(
      screen.getByText('Las estadísticas estarán disponibles próximamente.'),
    ).toBeInTheDocument();
  });
});
