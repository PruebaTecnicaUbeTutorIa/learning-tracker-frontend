import { get } from '../../services/http';
import type { AnalyticsSummary, AnalyticsFilters } from '../../types/api';

export function getAnalyticsSummary(
  filters: AnalyticsFilters,
  signal?: AbortSignal,
): Promise<AnalyticsSummary> {
  const params = new URLSearchParams();

  if (filters.topicId) {
    params.set('topicId', filters.topicId);
  }
  if (filters.type) {
    params.set('type', filters.type);
  }
  const query = params.toString();

  const url = `/analytics/summary${query ? `?${query}` : ''}`;

  return get<AnalyticsSummary>(url, signal);
}
