import { get } from '../../services/http';
import type { StudentRecommendations } from '../../types/api';

export function getStudentRecommendations(
  studentId: string,
  signal?: AbortSignal,
): Promise<StudentRecommendations> {
  return get<StudentRecommendations>(
    `/students/${encodeURIComponent(studentId)}/recommendations`,
    signal,
  );
}
