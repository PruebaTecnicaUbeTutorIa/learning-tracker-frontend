import { useCallback, useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { getAnalyticsSummary } from './analytics.service';
import { getTopics } from '../topics/topics.service';
import { ASSESSMENT_TYPE_OPTIONS } from '../assessments/assessmentTypes';
import type { AssessmentType, AnalyticsFilters } from '../../types/api';

const averageFormatter = new Intl.NumberFormat('es', { maximumFractionDigits: 2 });

function formatAverage(value: number | null): string {
  if (value === null) {
    return 'Sin evaluaciones';
  }

  return averageFormatter.format(value);
}

export default function AnalyticsPage() {
  const [filters, setFilters] = useState<AnalyticsFilters>({});

  const { data: topics, error: topicsError, isLoading: topicsLoading } = useApi(getTopics);

  const request = useCallback(
    (signal: AbortSignal) => getAnalyticsSummary(filters, signal),
    [filters],
  );

  const { data, error, isLoading } = useApi(request);

  return (
    <section className="page" aria-labelledby="analytics-title">
      <div className="page-heading">
        <h1 id="analytics-title">Estadísticas</h1>
        <p>Consulta el resumen de evaluaciones y el rendimiento de los estudiantes por tema.</p>
      </div>

      <div className="form-grid panel">
        <div className="field">
          <label htmlFor="analytics-type-filter">Tipo de evaluación</label>
          <select
            id="analytics-type-filter"
            value={filters.type ?? ''}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                type:
                  event.target.value === '' ? undefined : (event.target.value as AssessmentType),
              }))
            }
          >
            <option value="">Todos</option>
            {ASSESSMENT_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="analytics-topic-filter">Tema</label>
          <select
            id="analytics-topic-filter"
            value={filters.topicId ?? ''}
            disabled={topicsLoading}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                topicId: event.target.value === '' ? undefined : event.target.value,
              }))
            }
          >
            <option value="">Todos</option>
            {topics?.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
              </option>
            ))}
          </select>

          {topicsError && <ErrorState message={topicsError.message} />}
        </div>
      </div>

      {isLoading && <LoadingState message="Cargando estadísticas…" />}

      {error && <ErrorState message={error.message} />}

      {data && data.topics.length === 0 && (
        <EmptyState message="No hay temas disponibles para mostrar estadísticas." />
      )}

      {data && data.topics.length > 0 && (
        <>
          <dl className="analytics-indicators">
            <div>
              <dt>Estudiantes</dt>
              <dd>{data.totalStudents}</dd>
            </div>

            <div>
              <dt>Temas</dt>
              <dd>{data.totalTopics}</dd>
            </div>

            <div>
              <dt>Evaluaciones</dt>
              <dd>{data.totalAssessments}</dd>
            </div>

            <div>
              <dt>Promedio general</dt>
              <dd>{formatAverage(data.averageScore)}</dd>
            </div>

            <div>
              <dt>Evaluaciones con calificación inferior a {data.lowScoreThreshold}</dt>
              <dd>{data.assessmentsBelowThreshold}</dd>
            </div>

            <div>
              <dt>Temas con promedio inferior a {data.lowScoreThreshold}</dt>
              <dd>{data.topicsBelowThreshold}</dd>
            </div>

            <div>
              <dt>Tema con menor promedio</dt>
              <dd className="analytics-indicator-text">
                {data.lowestAverageTopic === null
                  ? 'Sin evaluaciones'
                  : `${data.lowestAverageTopic.name} — ${formatAverage(
                      data.lowestAverageTopic.averageScore,
                    )}`}
              </dd>
            </div>
          </dl>

          <div className="table-wrapper">
            <table>
              <caption>Promedio por tema</caption>
              <thead>
                <tr>
                  <th scope="col">Tema</th>
                  <th scope="col">Evaluaciones</th>
                  <th scope="col">Promedio</th>
                </tr>
              </thead>

              <tbody>
                {data.topics.map((topic) => (
                  <tr key={topic.id}>
                    <th scope="row">{topic.name}</th>
                    <td>{topic.assessmentCount}</td>
                    <td>{formatAverage(topic.averageScore)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
