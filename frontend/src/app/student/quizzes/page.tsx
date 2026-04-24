'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import api from '@/lib/axios';
import { Quiz } from '@/lib/types';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function BrowseQuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      setLoadError(false);
      const res = await api.get('/quizzes/available');
      setQuizzes(res.data);
    } catch {
      setLoadError(true);
      toast.error('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  const filteredQuizzes = quizzes.filter((quiz) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return [quiz.title, quiz.description || '', quiz.instructorName || ''].join(' ').toLowerCase().includes(term);
  });

  return (
    <AuthGuard requiredRole="STUDENT">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Available Quizzes</h1>
          <p className="text-text-secondary mt-1">Browse and attempt published quizzes</p>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, instructor, or keyword..."
            className="input-field mt-4 max-w-xl"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
          </div>
        ) : loadError ? (
          <div className="card text-center py-16">
            <p className="text-5xl mb-4">⚠️</p>
            <h3 className="text-xl font-semibold mb-2">Could not load quizzes</h3>
            <p className="text-text-secondary mb-4">Please try again. If the issue continues, check backend health.</p>
            <button onClick={fetchQuizzes} className="btn-primary">Retry</button>
          </div>
        ) : filteredQuizzes.length === 0 ? (
          <div className="card text-center py-16">
            <p className="text-5xl mb-4">🔍</p>
            <h3 className="text-xl font-semibold mb-2">No matching quizzes</h3>
            <p className="text-text-secondary">Try a different keyword or clear the search box.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredQuizzes.map((quiz) => (
              <div key={quiz.id} className="card flex flex-col hover:border-primary-500/20 hover:-translate-y-1 transition-all duration-300 group">
                <div className="flex-1">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-500/20 to-accent-500/20 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <span className="text-2xl">📝</span>
                  </div>
                  <h3 className="text-lg font-semibold mb-2 group-hover:text-primary-400 transition-colors">{quiz.title}</h3>
                  <p className="text-text-secondary text-sm mb-4 line-clamp-2">{quiz.description || 'No description available'}</p>
                  <div className="flex items-center gap-4 text-xs text-text-muted mb-4">
                    <span>By {quiz.instructorName}</span>
                    <span>{quiz.questionCount || 0} questions</span>
                    {quiz.timeLimitMinutes && <span>⏱️ {quiz.timeLimitMinutes} min</span>}
                  </div>
                </div>
                <Link href={`/student/quizzes/${quiz.id}/attempt`} className="btn-primary w-full text-center text-sm">
                  Start Quiz →
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>
    </AuthGuard>
  );
}
