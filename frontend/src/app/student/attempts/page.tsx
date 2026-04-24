'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import api from '@/lib/axios';
import { QuizAttempt } from '@/lib/types';
import toast from 'react-hot-toast';

export default function StudentAttemptsPage() {
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchAttempts();
  }, []);

  const fetchAttempts = async () => {
    try {
      setError(false);
      const res = await api.get('/attempts/my');
      setAttempts(res.data);
    } catch {
      setError(true);
      toast.error('Failed to load your submissions');
    } finally {
      setLoading(false);
    }
  };

  const sortedAttempts = useMemo(() => {
    return [...attempts].sort((a, b) => {
      const aDate = new Date(a.submittedAt || a.startedAt).getTime();
      const bDate = new Date(b.submittedAt || b.startedAt).getTime();
      return bDate - aDate;
    });
  }, [attempts]);

  return (
    <AuthGuard requiredRole="STUDENT">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">My Submissions</h1>
          <p className="text-text-secondary mt-1">Review your latest quiz attempts and open detailed results.</p>
        </div>

        {loading ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="card text-center py-14">
            <p className="text-5xl mb-3">⚠️</p>
            <h2 className="text-xl font-semibold mb-2">Could not load submissions</h2>
            <p className="text-text-secondary mb-5">Please try again after checking backend connection.</p>
            <button className="btn-primary" onClick={fetchAttempts}>Retry</button>
          </div>
        ) : sortedAttempts.length === 0 ? (
          <div className="card text-center py-14">
            <p className="text-5xl mb-3">🧭</p>
            <h2 className="text-xl font-semibold mb-2">No submissions yet</h2>
            <p className="text-text-secondary mb-5">Start your first quiz attempt to see results here.</p>
            <Link href="/student/quizzes" className="btn-primary inline-block">Browse Quizzes</Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {sortedAttempts.map((attempt) => {
              const hasScore = attempt.score != null && attempt.totalPoints != null;
              const percentage = hasScore && attempt.totalPoints
                ? Math.round(((attempt.score || 0) / attempt.totalPoints) * 100)
                : null;

              return (
                <article key={attempt.id} className="card">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <p className="text-xs text-text-muted mb-1">Submission #{attempt.id}</p>
                      <h2 className="text-lg font-semibold mb-1">{attempt.quizTitle || `Quiz #${attempt.quizId}`}</h2>
                      <p className="text-sm text-text-secondary">
                        {attempt.submittedAt
                          ? `Submitted on ${new Date(attempt.submittedAt).toLocaleString()}`
                          : `Started on ${new Date(attempt.startedAt).toLocaleString()}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {percentage != null ? (
                        <div className="text-right">
                          <p className="text-xl font-bold">{percentage}%</p>
                          <p className="text-xs text-text-muted">{attempt.score} / {attempt.totalPoints}</p>
                        </div>
                      ) : (
                        <span className="text-xs px-2 py-1 rounded-full border border-warning-500/40 text-warning-500 bg-warning-500/10">
                          In progress
                        </span>
                      )}

                      <Link href={`/student/attempts/${attempt.id}`} className="btn-primary text-sm !py-2 !px-4">
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </AuthGuard>
  );
}
