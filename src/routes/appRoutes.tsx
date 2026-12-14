import type { ReactElement } from 'react';
import AnalyticsPage from '../features/analytics/AnalyticsPage';
import AssessmentsPage from '../features/assessments/AssessmentsPage';
import RecommendationsPage from '../features/recommendations/RecommendationsPage';
import StudentsPage from '../features/students/StudentsPage';
import HomePage from './HomePage';

interface AppRoute {
  path: string;
  label: string;
  element: ReactElement;
}

export const appRoutes: AppRoute[] = [
  { path: '/', label: 'Inicio', element: <HomePage /> },
  { path: '/estudiantes', label: 'Estudiantes', element: <StudentsPage /> },
  { path: '/evaluaciones', label: 'Evaluaciones', element: <AssessmentsPage /> },
  { path: '/recomendaciones', label: 'Recomendaciones', element: <RecommendationsPage /> },
  { path: '/estadisticas', label: 'Estadísticas', element: <AnalyticsPage /> },
];
