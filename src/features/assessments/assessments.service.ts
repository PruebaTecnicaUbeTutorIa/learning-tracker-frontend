import { get } from '../../services/http';
import type { Assessment } from '../../types/api';

export function getAssessments(signal?: AbortSignal): Promise<Assessment[]> {
  return get<Assessment[]>('/assessments', signal);
}
