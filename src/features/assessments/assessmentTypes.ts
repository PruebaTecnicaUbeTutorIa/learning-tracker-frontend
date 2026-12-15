import type { AssessmentType } from '../../types/api';

export const ASSESSMENT_TYPE_LABELS: Record<AssessmentType, string> = {
  DIAGNOSTIC: 'Diagnóstica',
  PRACTICE: 'Práctica',
  REINFORCEMENT: 'Refuerzo',
};

export const ASSESSMENT_TYPE_OPTIONS: Array<{ value: AssessmentType; label: string }> = [
  { value: 'DIAGNOSTIC', label: ASSESSMENT_TYPE_LABELS.DIAGNOSTIC },
  { value: 'PRACTICE', label: ASSESSMENT_TYPE_LABELS.PRACTICE },
  { value: 'REINFORCEMENT', label: ASSESSMENT_TYPE_LABELS.REINFORCEMENT },
];
