import { useCallback } from 'react';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { useApi } from '../../hooks/useApi';
import { getStudentRecommendations } from './recommendations.service';

interface StudentRecommendationsProps {
  studentId: string;
}

const averageFormatter = new Intl.NumberFormat('es', { maximumFractionDigits: 2 });

export default function StudentRecommendations({ studentId }: StudentRecommendationsProps) {
  const request = useCallback(
    (signal: AbortSignal) => getStudentRecommendations(studentId, signal),
    [studentId],
  );
  const { data, error, isLoading } = useApi(request);

  if (isLoading) {
    return <LoadingState message="Cargando recomendaciones…" />;
  }
  if (error) {
    return <ErrorState message={error.message} />;
  }
  if (!data || data.topics.length === 0) {
    return <EmptyState message="No hay temas disponibles para generar recomendaciones." />;
  }

  return (
    <div className="table-wrapper">
      <table>
        <caption>Recomendaciones por tema</caption>
        <thead>
          <tr>
            <th scope="col">Tema</th>
            <th scope="col">Evaluaciones</th>
            <th scope="col">Promedio</th>
            <th scope="col">Nivel de desempeño</th>
            <th scope="col">Recomendación</th>
          </tr>
        </thead>
        <tbody>
          {data.topics.map((topic) => (
            <tr key={topic.topicId}>
              <th scope="row">{topic.topicName}</th>
              <td>{topic.assessmentCount}</td>
              <td>
                {topic.average === null
                  ? 'Sin evaluaciones'
                  : averageFormatter.format(topic.average)}
              </td>
              <td>{topic.levelLabel}</td>
              <td>{topic.recommendation}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
