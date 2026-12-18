import { useCallback, useEffect, useState } from 'react';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { useApi } from '../../hooks/useApi';
import { getStudents, searchStudents } from './students.service';

const SEARCH_DEBOUNCE_MS = 300;

function formatResultCount(count: number): string {
  return count === 1 ? '1 estudiante encontrado.' : `${count} estudiantes encontrados.`;
}

export default function StudentsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const normalizedInput = searchInput.trim();

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  const requestStudents = useCallback(
    (signal: AbortSignal) =>
      debouncedSearch ? searchStudents(debouncedSearch, signal) : getStudents(signal),
    [debouncedSearch],
  );

  const { data: students, error, isLoading } = useApi(requestStudents);
  const isWaitingForSearch = normalizedInput !== debouncedSearch;

  return (
    <section className="page" aria-labelledby="students-title">
      <div className="page-heading">
        <h1 id="students-title">Estudiantes</h1>
        <p>Consulta la información de las personas registradas.</p>
      </div>

      <div className="field">
        <label htmlFor="student-search">Buscar estudiantes</label>
        <input
          id="student-search"
          type="search"
          value={searchInput}
          placeholder="Nombre, apellido o correo electrónico"
          onChange={(event) => setSearchInput(event.target.value)}
        />
      </div>

      {(isWaitingForSearch || isLoading) && <LoadingState message="Cargando estudiantes…" />}
      {!isWaitingForSearch && !isLoading && error && <ErrorState message={error.message} />}
      {!isWaitingForSearch && !isLoading && !error && students && (
        <>
          <p className="results-count" aria-live="polite">
            {formatResultCount(students.length)}
          </p>
          {students.length === 0 &&
            (debouncedSearch ? (
              <EmptyState message={`No se encontraron estudiantes para "${debouncedSearch}".`} />
            ) : (
              <EmptyState message="No hay estudiantes registrados." />
            ))}
          {students.length > 0 && (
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
        </>
      )}
    </section>
  );
}
