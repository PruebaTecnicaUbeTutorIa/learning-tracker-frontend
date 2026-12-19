import { useCallback } from 'react';
import { useApi } from '../../hooks/useApi';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { getAnalyticsSummary } from './analytics.service';

const averageFormatter = new Intl.NumberFormat('es', { maximumFractionDigits: 2 });

function formatAverage(value: number | null): string {
  if (value === null) {
    return 'Sin evaluaciones';
  }

  return averageFormatter.format(value);
}

export default function AnalyticsPage() {
  const request = useCallback((signal: AbortSignal) => getAnalyticsSummary({}, signal), []);
  const { data, error, isLoading } = useApi(request);

  return (
    <section className="page" aria-labelledby="analytics-title">
      <div className="page-heading">
        <h1 id="analytics-title">Estadísticas</h1>
        <p>Consulta el resumen de evaluaciones y el rendimiento de los estudiantes por tema.</p>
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
              <dd>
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
