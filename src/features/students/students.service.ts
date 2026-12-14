import { get } from '../../services/http';
import type { Student } from '../../types/api';

export function getStudents(signal?: AbortSignal): Promise<Student[]> {
  return get<Student[]>('/students', signal);
}
