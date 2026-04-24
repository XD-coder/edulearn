'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import api from '@/lib/axios';
import { Quiz } from '@/lib/types';
import toast from 'react-hot-toast';

export default function InstructorQuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyQuizId, setBusyQuizId] = useState<number | null>(null);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const res = await api.get('/quizzes/my');
      setQuizzes(res.data);
    } catch {
      toast.error('Failed to load your quizzes');
    } finally {
      setLoading(false);
    }
  };

  const togglePublish = async (quiz: Quiz) => {
    setBusyQuizId(quiz.id);
    try {
      await api.patch(`/quizzes/${quiz.id}/publish`, { published: !quiz.published });
      toast.success(quiz.published ? 'Quiz unpublished' : 'Quiz published');
      setQuizzes((prev) => prev.map((q) => (q.id === quiz.id ? { ...q, published: !q.published } : q)));
    } catch {
      toast.error('Failed to update publish status');
    } finally {
      setBusyQuizId(null);
    }
  };

  const deleteQuiz = async (quiz: Quiz) => {
    if (!confirm(`Delete "${quiz.title}"? This action cannot be undone.`)) {
      return;
    }

    setBusyQuizId(quiz.id);
    try {
      await api.delete(`/quizzes/${quiz.id}`);
      setQuizzes((prev) => prev.filter((q) => q.id !== quiz.id));
      toast.success('Quiz deleted');
    } catch {
      toast.error('Failed to delete quiz');
    } finally {
      setBusyQuizId(null);
    }
  };

  return (
    <AuthGuard requiredRole="INSTRUCTOR">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold">My Quizzes</h1>
            <p className="text-text-secondary mt-1">Manage draft and published quizzes from one place.</p>
          </div>
          <Link href="/instructor/quizzes/new" className="btn-primary text-sm w-full sm:w-auto text-center">
            + Create Quiz
          </Link>
        </div>

        {loading ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
          </div>
        ) : quizzes.length === 0 ? (
          <div className="card text-center py-14">
            <p className="text-5xl mb-4">📚</p>
            <h2 className="text-xl font-semibold mb-2">No quizzes yet</h2>
            <p className="text-text-secondary mb-6">Create your first quiz to start assigning assessments.</p>
            <Link href="/instructor/quizzes/new" className="btn-primary inline-block">
              Create First Quiz
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {quizzes.map((quiz) => {
              const busy = busyQuizId === quiz.id;
              return (
                <article key={quiz.id} className="card">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h2 className="text-xl font-semibold truncate">{quiz.title}</h2>
                        <span className={`text-xs px-2 py-1 rounded-full border ${quiz.published ? 'text-success-500 border-success-500/40 bg-success-500/10' : 'text-warning-500 border-warning-500/40 bg-warning-500/10'}`}>
                          {quiz.published ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      <p className="text-text-secondary text-sm mb-2">{quiz.description || 'No description added.'}</p>
                      <div className="text-xs text-text-muted flex flex-wrap gap-3">
                        <span>{quiz.questionCount ?? 0} questions</span>
                        {quiz.timeLimitMinutes ? <span>{quiz.timeLimitMinutes} min time limit</span> : <span>No time limit</span>}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button onClick={() => togglePublish(quiz)} disabled={busy} className="btn-secondary text-xs !py-2 !px-3">
                        {quiz.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <Link href={`/instructor/quizzes/${quiz.id}/edit`} className="btn-primary text-xs !py-2 !px-3">
                        Edit
                      </Link>
                      <button onClick={() => deleteQuiz(quiz)} disabled={busy} className="btn-danger text-xs !py-2 !px-3">
                        Delete
                      </button>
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
