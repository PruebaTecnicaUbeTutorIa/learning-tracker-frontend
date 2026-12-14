import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { useApi } from '../../hooks/useApi';
import { getStudents } from '../students/students.service';

export default function RecommendationsPage() {
  const { data: students, error, isLoading } = useApi(getStudents);

  return (
    <section className="page" aria-labelledby="recommendations-title">
      <div className="page-heading">
        <h1 id="recommendations-title">Recomendaciones</h1>
        <p>Selecciona un estudiante para identificar su contexto académico.</p>
      </div>

      {isLoading && <LoadingState message="Cargando estudiantes…" />}
      {error && <ErrorState message={error.message} />}
      {students && students.length === 0 && (
        <EmptyState message="No hay estudiantes disponibles." />
      )}
      {students && students.length > 0 && (
        <>
          <div className="field">
            <label htmlFor="student-selector">Estudiante</label>
            <select id="student-selector" defaultValue="">
              <option value="" disabled>
                Selecciona un estudiante
              </option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.firstName} {student.lastName}
                </option>
              ))}
            </select>
          </div>
          <EmptyState message="Selecciona un estudiante para consultar sus recomendaciones." />
        </>
      )}
    </section>
  );
}
