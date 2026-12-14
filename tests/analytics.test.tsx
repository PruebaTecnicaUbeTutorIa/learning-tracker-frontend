import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import AnalyticsPage from '../src/features/analytics/AnalyticsPage';

describe('AnalyticsPage', () => {
  it('renders only the base page', () => {
    render(<AnalyticsPage />);

    expect(screen.getByRole('heading', { name: 'Estadísticas', level: 1 })).toBeInTheDocument();
    expect(
      screen.getByText('Las estadísticas estarán disponibles próximamente.'),
    ).toBeInTheDocument();
  });
});
