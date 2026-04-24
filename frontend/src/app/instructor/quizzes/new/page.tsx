'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { quizSchema, QuizFormData } from '@/lib/schemas';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import api from '@/lib/axios';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function NewQuizPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<QuizFormData>({
    resolver: zodResolver(quizSchema),
  });

  const onSubmit = async (data: QuizFormData) => {
    setLoading(true);
    try {
      const res = await api.post('/quizzes', data);
      toast.success('Quiz created!');
      router.push(`/instructor/quizzes/${res.data.id}/edit`);
    } catch {
      toast.error('Failed to create quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthGuard requiredRole="INSTRUCTOR">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Create New Quiz</h1>

        <div className="card mb-6">
          <h2 className="text-lg font-semibold mb-2">Before you publish</h2>
          <ul className="text-sm text-text-secondary space-y-1">
            <li>Use a clear title students can identify quickly.</li>
            <li>Add a short description that explains the scope.</li>
            <li>Set a time limit only if time pressure is intentional.</li>
          </ul>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5">
          <div>
            <label htmlFor="title" className="label">Title</label>
            <input id="title" {...register('title')} className="input-field" placeholder="e.g. JavaScript Fundamentals" />
            {errors.title && <p className="text-danger-500 text-xs mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <label htmlFor="description" className="label">Description (optional)</label>
            <textarea id="description" {...register('description')} className="input-field min-h-[100px] resize-y" placeholder="Brief description of the quiz" />
          </div>

          <div>
            <label htmlFor="timeLimitMinutes" className="label">Time Limit (minutes, optional)</label>
            <input
              id="timeLimitMinutes"
              type="number"
              {...register('timeLimitMinutes', { valueAsNumber: true })}
              className="input-field"
              placeholder="e.g. 30"
            />
            {errors.timeLimitMinutes && <p className="text-danger-500 text-xs mt-1">{errors.timeLimitMinutes.message}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Creating quiz...' : 'Create Quiz'}
            </button>
            <button type="button" onClick={() => router.back()} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </main>
    </AuthGuard>
  );
}
