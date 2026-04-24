'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import api from '@/lib/axios';
import { QuizAttempt, AttemptAnswer, Question } from '@/lib/types';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function AttemptResultPage() {
  const params = useParams();
  const attemptId = params.id as string;

  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [answers, setAnswers] = useState<AttemptAnswer[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [attemptId]);

  const fetchData = async () => {
    try {
      const [attemptRes, answersRes] = await Promise.all([
        api.get(`/attempts/${attemptId}`),
        api.get(`/attempts/${attemptId}/answers`),
      ]);
      setAttempt(attemptRes.data);
      setAnswers(answersRes.data);

      const questionsRes = await api.get(`/quizzes/${attemptRes.data.quizId}/questions`);
      setQuestions(questionsRes.data);
    } catch {
      toast.error('Failed to load result');
    } finally {
      setLoading(false);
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

  if (!attempt) {
    return (
      <AuthGuard requiredRole="STUDENT">
        <Navbar />
        <main className="max-w-3xl mx-auto px-4 py-12">
          <div className="card text-center">
            <p className="text-4xl mb-3">🤔</p>
            <h1 className="text-2xl font-semibold mb-2">Attempt not found</h1>
            <p className="text-text-secondary mb-6">The result is unavailable or you may not have access to this attempt.</p>
            <Link href="/student/quizzes" className="btn-primary inline-block">Browse Quizzes</Link>
          </div>
        </main>
      </AuthGuard>
    );
  }

  const percentage = attempt?.score != null && attempt?.totalPoints
    ? Math.round((attempt.score / attempt.totalPoints) * 100)
    : 0;
  const passed = percentage >= 70;

  return (
    <AuthGuard requiredRole="STUDENT">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <Link href="/student/dashboard" className="text-text-secondary hover:text-text-primary text-sm mb-4 inline-flex items-center gap-1">
          ← Back to Dashboard
        </Link>

        {/* Score Card */}
        <div className={`card text-center py-10 mb-8 border ${passed ? 'border-success-500/30' : 'border-danger-500/30'}`}>
          <div className={`text-6xl font-black mb-2 ${passed ? 'text-success-500' : 'text-danger-500'}`}>
            {percentage}%
          </div>
          <p className="text-text-secondary mb-1">
            {attempt?.score} / {attempt?.totalPoints} points
          </p>
          <p className={`text-sm font-medium ${passed ? 'text-success-500' : 'text-danger-500'}`}>
            {passed ? '🎉 Passed!' : 'Keep practicing!'}
          </p>
          <div className="flex justify-center gap-4 mt-4 text-xs text-text-muted">
            <span>{answers.filter(a => a.correct).length} correct</span>
            <span>{answers.filter(a => !a.correct).length} incorrect</span>
          </div>
        </div>

        {/* Answer Review */}
        <h2 className="text-xl font-semibold mb-4">Answer Review</h2>
        <div className="space-y-4">
          {questions.map((q, i) => {
            const answer = answers.find(a => a.questionId === q.id);
            return (
              <div key={q.id} className={`card border ${answer?.correct ? 'border-success-500/20' : 'border-danger-500/20'}`}>
                <div className="flex items-start gap-3 mb-3">
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${answer?.correct ? 'bg-success-500/20 text-success-500' : 'bg-danger-500/20 text-danger-500'}`}>
                    {answer?.correct ? '✓' : '✗'}
                  </span>
                  <p className="font-medium">
                    <span className="text-text-muted mr-1">Q{i + 1}.</span>
                    {q.text}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 ml-10">
                  {(['A', 'B', 'C', 'D'] as const).map((opt) => {
                    const isCorrect = q.correctOption === opt;
                    const isSelected = answer?.selectedOption === opt;
                    let cls = 'bg-surface-lighter text-text-secondary';
                    if (isCorrect) cls = 'bg-success-500/15 text-success-500 border border-success-500/30';
                    else if (isSelected && !isCorrect) cls = 'bg-danger-500/15 text-danger-500 border border-danger-500/30';
                    return (
                      <div key={opt} className={`px-3 py-2 rounded-lg text-sm ${cls}`}>
                        <span className="font-medium mr-1">{opt}.</span>
                        {q[`option${opt}` as keyof Question] as string}
                        {isCorrect && <span className="ml-1 text-xs">✓</span>}
                        {isSelected && !isCorrect && <span className="ml-1 text-xs">(your answer)</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <Link href="/student/quizzes" className="btn-primary inline-block">
            Take Another Quiz
          </Link>
        </div>
      </main>
    </AuthGuard>
  );
}
