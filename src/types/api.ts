export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface Topic {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export type AssessmentType = 'DIAGNOSTIC' | 'PRACTICE' | 'REINFORCEMENT';

export interface CreateAssessmentPayload {
  studentId: string;
  topicId: string;
  score: number;
  type: AssessmentType;
}

export interface Assessment {
  id: string;
  studentId: string;
  topicId: string;
  score: number;
  type: AssessmentType;
  createdAt: string;
  updatedAt: string;
  student: Pick<Student, 'id' | 'firstName' | 'lastName' | 'email'>;
  topic: Pick<Topic, 'id' | 'name' | 'description'>;
}

export type PerformanceLevel =
  'NEEDS_REINFORCEMENT' | 'NEEDS_PRACTICE' | 'ADEQUATE_MASTERY' | 'NO_EVIDENCE';

export interface TopicRecommendation {
  topicId: string;
  topicName: string;
  assessmentCount: number;
  average: number | null;
  level: PerformanceLevel;
  levelLabel: string;
  recommendation: string;
}

export interface StudentRecommendations {
  studentId: string;
  topics: TopicRecommendation[];
}

export interface TopicAnalytics {
  id: string;
  name: string;
  assessmentCount: number;
  averageScore: number | null;
}

export interface AnalyticsFilters {
  type?: AssessmentType;
  topicId?: string;
}

export interface AnalyticsSummary {
  filters: {
    type: AssessmentType | null;
    topicId: string | null;
  };
  lowScoreThreshold: number;
  totalStudents: number;
  totalTopics: number;
  totalAssessments: number;
  averageScore: number | null;
  assessmentsBelowThreshold: number;
  topicsBelowThreshold: number;
  lowestAverageTopic: TopicAnalytics | null;
  topics: TopicAnalytics[];
}
