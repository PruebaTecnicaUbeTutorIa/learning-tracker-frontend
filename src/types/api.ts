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
