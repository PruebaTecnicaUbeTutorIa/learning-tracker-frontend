import { useState } from 'react';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { useApi } from '../../hooks/useApi';
import { getStudents } from '../students/students.service';
import StudentRecommendations from './StudentRecommendations';

export default function RecommendationsPage() {
  const { data: students, error, isLoading } = useApi(getStudents);
  const [selectedStudentId, setSelectedStudentId] = useState('');

  return (
    <section className="page" aria-labelledby="recommendations-title">
      <div className="page-heading">
        <h1 id="recommendations-title">Recomendaciones</h1>
        <p>Selecciona un estudiante para ver sus recomendaciones académicas por tema.</p>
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
            <select
              id="student-selector"
              value={selectedStudentId}
              onChange={(event) => setSelectedStudentId(event.target.value)}
            >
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
          {selectedStudentId ? (
            <StudentRecommendations key={selectedStudentId} studentId={selectedStudentId} />
          ) : (
            <EmptyState message="Selecciona un estudiante para consultar sus recomendaciones." />
          )}
        </>
      )}
    </section>
  );
}
