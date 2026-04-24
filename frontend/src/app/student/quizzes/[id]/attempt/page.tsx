'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import api from '@/lib/axios';
import { Quiz, Question } from '@/lib/types';
import toast from 'react-hot-toast';

export default function AttemptQuizPage() {
  const params = useParams();
  const router = useRouter();
  const quizId = params.id as string;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  const fetchQuiz = async () => {
    try {
      const [quizRes, questionsRes] = await Promise.all([
        api.get(`/quizzes/${quizId}`),
        api.get(`/quizzes/${quizId}/questions`),
      ]);
      setQuiz(quizRes.data);
      // Remove correct answers from client view
      setQuestions(questionsRes.data.map((q: Question) => ({ ...q, correctOption: undefined })));
    } catch {
      toast.error('Failed to load quiz');
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = async () => {
    try {
      const res = await api.post(`/attempts/start/${quizId}`);
      setAttemptId(res.data.id);
      setStarted(true);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Failed to start quiz');
    }
  };

  const selectAnswer = (questionId: number, option: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: option }));
  };

  const submitQuiz = async () => {
    if (!attemptId) return;
    if (!confirm('Are you sure you want to submit? You cannot change your answers after.')) return;

    setSubmitting(true);
    try {
      const payload = {
        answers: Object.entries(answers).map(([questionId, selectedOption]) => ({
          questionId: Number(questionId),
          selectedOption,
        })),
      };
      await api.post(`/attempts/${attemptId}/submit`, payload);
      toast.success('Quiz submitted!');
      router.push(`/student/attempts/${attemptId}`);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AuthGuard requiredRole="STUDENT">
        <Navbar />
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard requiredRole="STUDENT">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-8">
        {!started ? (
          /* Pre-Start Screen */
          <div className="card text-center py-16">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500/20 to-accent-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <span className="text-3xl">📝</span>
            </div>
            <h1 className="text-3xl font-bold mb-2">{quiz?.title}</h1>
            <p className="text-text-secondary mb-6 max-w-md mx-auto">{quiz?.description}</p>
            <div className="flex items-center justify-center gap-6 text-sm text-text-muted mb-8">
              <span>{questions.length} questions</span>
              {quiz?.timeLimitMinutes && <span>⏱️ {quiz.timeLimitMinutes} minutes</span>}
            </div>
            {questions.length === 0 && (
              <p className="text-warning-500 text-sm mb-4">This quiz has no questions yet. Please try another quiz.</p>
            )}
            <div className="flex justify-center gap-3">
              <button
                onClick={startQuiz}
                disabled={questions.length === 0}
                className="btn-primary text-lg !py-3 !px-8"
              >
              Start Quiz →
              </button>
              <button onClick={() => router.push('/student/quizzes')} className="btn-secondary text-lg !py-3 !px-8">
                Back
              </button>
            </div>
          </div>
        ) : (
          /* Quiz in Progress */
          <>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold">{quiz?.title}</h1>
              <span className="text-sm text-text-muted">
                {Object.keys(answers).length}/{questions.length} answered
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-surface-lighter rounded-full h-2 mb-8 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-300"
                style={{ width: `${(Object.keys(answers).length / questions.length) * 100}%` }}
              />
            </div>

            <div className="space-y-6">
              {questions.map((q, i) => (
                <div key={q.id} className={`card transition-all ${answers[q.id] ? 'border-primary-500/20' : ''}`}>
                  <p className="font-medium mb-4">
                    <span className="text-primary-400 mr-2">Q{i + 1}.</span>
                    {q.text}
                  </p>
                  <div className="grid gap-2">
                    {(['A', 'B', 'C', 'D'] as const).map((opt) => (
                      <button
                        key={opt}
                        onClick={() => selectAnswer(q.id, opt)}
                        className={`text-left px-4 py-3 rounded-xl border transition-all duration-200 ${
                          answers[q.id] === opt
                            ? 'border-primary-500 bg-primary-500/10 text-primary-400'
                            : 'border-white/5 bg-surface-lighter text-text-secondary hover:border-white/20 hover:bg-surface-lighter/80'
                        }`}
                      >
                        <span className="font-semibold mr-2">{opt}.</span>
                        {q[`option${opt}` as keyof Question] as string}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="sticky bottom-4 mt-8">
              <div className="glass rounded-2xl p-4 flex items-center justify-between">
                <span className="text-text-secondary text-sm">
                  {Object.keys(answers).length} of {questions.length} answered
                </span>
                <button
                  onClick={submitQuiz}
                  disabled={submitting || Object.keys(answers).length === 0}
                  className="btn-primary"
                >
                  {submitting ? 'Submitting...' : 'Submit Quiz'}
                </button>
              </div>
            </div>
          </>
        )}
      </main>
    </AuthGuard>
  );
}
