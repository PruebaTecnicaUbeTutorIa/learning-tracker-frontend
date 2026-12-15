import { useState } from 'react';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { useApi } from '../../hooks/useApi';
import { getAssessments } from './assessments.service';
import { ASSESSMENT_TYPE_LABELS } from './assessmentTypes';
import { CreateAssessmentForm } from './CreateAssessmentForm';

const dateFormatter = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export default function AssessmentsPage() {
  const { data: assessments, error, isLoading, reload } = useApi(getAssessments);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function handleToggleForm() {
    setIsFormOpen((open) => !open);
    setSuccessMessage(null);
  }

  function handleCreated() {
    setIsFormOpen(false);
    setSuccessMessage('Evaluación registrada correctamente.');
    reload();
  }

  return (
    <section className="page" aria-labelledby="assessments-title">
      <div className="page-heading page-heading-row">
        <div>
          <h1 id="assessments-title">Evaluaciones</h1>
          <p>Revisa las calificaciones y los temas evaluados.</p>
        </div>
        <button
          type="button"
          className="button button-primary"
          aria-expanded={isFormOpen}
          onClick={handleToggleForm}
        >
          {isFormOpen ? 'Cerrar formulario' : 'Registrar evaluación'}
        </button>
      </div>

      {successMessage && !error && (
        <div className="state state-success" role="status">
          {successMessage}
        </div>
      )}

      {isFormOpen && (
        <CreateAssessmentForm onCancel={() => setIsFormOpen(false)} onCreated={handleCreated} />
      )}

      {isLoading && <LoadingState message="Cargando evaluaciones…" />}
      {error && <ErrorState message={error.message} />}
      {assessments && assessments.length === 0 && (
        <EmptyState message="No hay evaluaciones registradas." />
      )}
      {assessments && assessments.length > 0 && (
        <div className="table-wrapper">
          <table>
            <caption>Listado de evaluaciones</caption>
            <thead>
              <tr>
                <th scope="col">Estudiante</th>
                <th scope="col">Tema</th>
                <th scope="col">Calificación</th>
                <th scope="col">Tipo</th>
                <th scope="col">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {assessments.map((assessment) => (
                <tr key={assessment.id}>
                  <td>
                    {assessment.student.firstName} {assessment.student.lastName}
                  </td>
                  <td>{assessment.topic.name}</td>
                  <td>{assessment.score}</td>
                  <td>{ASSESSMENT_TYPE_LABELS[assessment.type]}</td>
                  <td>
                    <time dateTime={assessment.createdAt}>
                      {dateFormatter.format(new Date(assessment.createdAt))}
                    </time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
