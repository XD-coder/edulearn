export interface Quiz {
  id: number;
  title: string;
  description: string | null;
  instructorId: number;
  timeLimitMinutes: number | null;
  published: boolean;
  createdAt: string;
  instructorName?: string;
  questionCount?: number;
}

export interface Question {
  id: number;
  quizId: number;
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: string;
  points: number;
  sortOrder: number;
}

export interface QuizAttempt {
  id: number;
  quizId: number;
  studentId: number;
  score: number | null;
  totalPoints: number | null;
  startedAt: string;
  submittedAt: string | null;
  quizTitle?: string;
  studentName?: string;
}

export interface AttemptAnswer {
  id: number;
  attemptId: number;
  questionId: number;
  selectedOption: string | null;
  correct: boolean;
}

export interface StudentStats {
  totalAttempts: number;
  averageScore: number;
}
