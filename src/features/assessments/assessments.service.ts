import { get, post } from '../../services/http';
import type { Assessment, CreateAssessmentPayload } from '../../types/api';

export function getAssessments(signal?: AbortSignal): Promise<Assessment[]> {
  return get<Assessment[]>('/assessments', signal);
}

export function createAssessment(
  payload: CreateAssessmentPayload,
  signal?: AbortSignal,
): Promise<Assessment> {
  return post<Assessment, CreateAssessmentPayload>('/assessments', payload, signal);
}
