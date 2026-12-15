import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { useApi } from '../../hooks/useApi';
import { ApiHttpError } from '../../services/http';
import type { AssessmentType } from '../../types/api';
import { getStudents } from '../students/students.service';
import { getTopics } from '../topics/topics.service';
import { createAssessment } from './assessments.service';
import { ASSESSMENT_TYPE_OPTIONS } from './assessmentTypes';

interface CreateAssessmentFormProps {
  onCancel: () => void;
  onCreated: () => void;
}

interface FormValues {
  studentId: string;
  topicId: string;
  type: AssessmentType | '';
  score: string;
}

type FormField = keyof FormValues;
type FieldErrors = Partial<Record<FormField, string>>;

function validateAssessmentForm(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.studentId) {
    errors.studentId = 'Selecciona un estudiante.';
  }

  if (!values.topicId) {
    errors.topicId = 'Selecciona un tema.';
  }

  if (!values.type) {
    errors.type = 'Selecciona un tipo de evaluación.';
  }

  const trimmedScore = values.score.trim();
  if (!trimmedScore) {
    errors.score = 'Ingresa una calificación entre 0 y 100.';
  } else if (!/^-?\d+$/.test(trimmedScore)) {
    errors.score = 'La calificación debe ser un número entero entre 0 y 100.';
  } else {
    const numericScore = Number(trimmedScore);
    if (!Number.isSafeInteger(numericScore) || numericScore < 0 || numericScore > 100) {
      errors.score = 'La calificación debe ser un número entero entre 0 y 100.';
    }
  }

  return errors;
}

function getSubmissionErrorMessage(error: unknown): string {
  if (error instanceof ApiHttpError) {
    if (error.code === 'NOT_FOUND') {
      return 'El estudiante o el tema seleccionado ya no existe.';
    }
    if (error.code === 'VALIDATION_ERROR') {
      return 'Revisa los datos ingresados; la calificación debe estar entre 0 y 100.';
    }
  }

  return error instanceof Error ? error.message : 'No se pudo registrar la evaluación.';
}

export function CreateAssessmentForm({ onCancel, onCreated }: CreateAssessmentFormProps) {
  const studentsState = useApi(getStudents);
  const topicsState = useApi(getTopics);

  const [values, setValues] = useState<FormValues>({
    studentId: '',
    topicId: '',
    type: '',
    score: '',
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submittingRef = useRef(false);
  const submitControllerRef = useRef<AbortController | null>(null);
  const studentSelectRef = useRef<HTMLSelectElement | null>(null);
  const topicSelectRef = useRef<HTMLSelectElement | null>(null);
  const typeSelectRef = useRef<HTMLSelectElement | null>(null);
  const scoreInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      submitControllerRef.current?.abort();
    };
  }, []);

  const isLoadingOptions = studentsState.isLoading || topicsState.isLoading;
  const optionsError = studentsState.error ?? topicsState.error;
  const students = studentsState.data;
  const topics = topicsState.data;

  function updateField<K extends FormField>(field: K, value: FormValues[K]) {
    setValues((previous) => ({ ...previous, [field]: value }));
    setFieldErrors((previous) => {
      if (!previous[field]) {
        return previous;
      }
      const next = { ...previous };
      delete next[field];
      return next;
    });
    if (submitError) {
      setSubmitError(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    const errors = validateAssessmentForm(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError(null);
      if (errors.studentId) {
        studentSelectRef.current?.focus();
      } else if (errors.topicId) {
        topicSelectRef.current?.focus();
      } else if (errors.type) {
        typeSelectRef.current?.focus();
      } else if (errors.score) {
        scoreInputRef.current?.focus();
      }
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setFieldErrors({});
    setSubmitError(null);

    const controller = new AbortController();
    submitControllerRef.current = controller;

    try {
      await createAssessment(
        {
          studentId: values.studentId,
          topicId: values.topicId,
          type: values.type as AssessmentType,
          score: Number(values.score.trim()),
        },
        controller.signal,
      );
      onCreated();
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') {
        return;
      }
      setSubmitError(getSubmissionErrorMessage(error));
    } finally {
      if (submitControllerRef.current === controller) {
        submitControllerRef.current = null;
      }
      if (!controller.signal.aborted) {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
    }
  }

  return (
    <section className="panel" aria-labelledby="create-assessment-title">
      <div className="panel-header">
        <h2 id="create-assessment-title">Registrar evaluación</h2>
        <button
          type="button"
          className="button button-secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancelar
        </button>
      </div>

      {isLoadingOptions && <LoadingState message="Cargando estudiantes y temas…" />}
      {!isLoadingOptions && optionsError && <ErrorState message={optionsError.message} />}
      {!isLoadingOptions && !optionsError && students && students.length === 0 && (
        <EmptyState message="No hay estudiantes registrados para asignar una evaluación." />
      )}
      {!isLoadingOptions &&
        !optionsError &&
        students &&
        students.length > 0 &&
        topics &&
        topics.length === 0 && (
          <EmptyState message="No hay temas registrados para asignar una evaluación." />
        )}

      {!isLoadingOptions &&
        !optionsError &&
        students &&
        students.length > 0 &&
        topics &&
        topics.length > 0 && (
          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            {submitError && <ErrorState message={submitError} />}

            <div className="form-grid">
              <div className="field">
                <label htmlFor="assessment-student">Estudiante</label>
                <select
                  ref={studentSelectRef}
                  id="assessment-student"
                  value={values.studentId}
                  onChange={(event) => updateField('studentId', event.target.value)}
                  aria-invalid={Boolean(fieldErrors.studentId)}
                  aria-describedby={fieldErrors.studentId ? 'assessment-student-error' : undefined}
                  disabled={isSubmitting}
                >
                  <option value="">Selecciona un estudiante</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.firstName} {student.lastName}
                    </option>
                  ))}
                </select>
                {fieldErrors.studentId && (
                  <p id="assessment-student-error" className="field-error">
                    {fieldErrors.studentId}
                  </p>
                )}
              </div>

              <div className="field">
                <label htmlFor="assessment-topic">Tema</label>
                <select
                  ref={topicSelectRef}
                  id="assessment-topic"
                  value={values.topicId}
                  onChange={(event) => updateField('topicId', event.target.value)}
                  aria-invalid={Boolean(fieldErrors.topicId)}
                  aria-describedby={fieldErrors.topicId ? 'assessment-topic-error' : undefined}
                  disabled={isSubmitting}
                >
                  <option value="">Selecciona un tema</option>
                  {topics.map((topic) => (
                    <option key={topic.id} value={topic.id}>
                      {topic.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.topicId && (
                  <p id="assessment-topic-error" className="field-error">
                    {fieldErrors.topicId}
                  </p>
                )}
              </div>

              <div className="field">
                <label htmlFor="assessment-type">Tipo de evaluación</label>
                <select
                  ref={typeSelectRef}
                  id="assessment-type"
                  value={values.type}
                  onChange={(event) =>
                    updateField('type', event.target.value as AssessmentType | '')
                  }
                  aria-invalid={Boolean(fieldErrors.type)}
                  aria-describedby={fieldErrors.type ? 'assessment-type-error' : undefined}
                  disabled={isSubmitting}
                >
                  <option value="">Selecciona un tipo</option>
                  {ASSESSMENT_TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {fieldErrors.type && (
                  <p id="assessment-type-error" className="field-error">
                    {fieldErrors.type}
                  </p>
                )}
              </div>

              <div className="field">
                <label htmlFor="assessment-score">Calificación (0 a 100)</label>
                <input
                  ref={scoreInputRef}
                  id="assessment-score"
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  inputMode="numeric"
                  value={values.score}
                  onChange={(event) => updateField('score', event.target.value)}
                  aria-invalid={Boolean(fieldErrors.score)}
                  aria-describedby={fieldErrors.score ? 'assessment-score-error' : undefined}
                  disabled={isSubmitting}
                />
                {fieldErrors.score && (
                  <p id="assessment-score-error" className="field-error">
                    {fieldErrors.score}
                  </p>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="button button-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Guardando…' : 'Guardar evaluación'}
              </button>
            </div>
          </form>
        )}
    </section>
  );
}
