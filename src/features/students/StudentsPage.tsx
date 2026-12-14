import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { useApi } from '../../hooks/useApi';
import { getStudents } from './students.service';

export default function StudentsPage() {
  const { data: students, error, isLoading } = useApi(getStudents);

  return (
    <section className="page" aria-labelledby="students-title">
      <div className="page-heading">
        <h1 id="students-title">Estudiantes</h1>
        <p>Consulta la información de las personas registradas.</p>
      </div>

      {isLoading && <LoadingState message="Cargando estudiantes…" />}
      {error && <ErrorState message={error.message} />}
      {students && students.length === 0 && (
        <EmptyState message="No hay estudiantes registrados." />
      )}
      {students && students.length > 0 && (
        <div className="table-wrapper">
          <table>
            <caption>Listado de estudiantes</caption>
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Apellido</th>
                <th scope="col">Correo electrónico</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id}>
                  <td>{student.firstName}</td>
                  <td>{student.lastName}</td>
                  <td>{student.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
