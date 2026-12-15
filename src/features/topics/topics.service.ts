import { get } from '../../services/http';
import type { Topic } from '../../types/api';

export function getTopics(signal?: AbortSignal): Promise<Topic[]> {
  return get<Topic[]>('/topics', signal);
}
