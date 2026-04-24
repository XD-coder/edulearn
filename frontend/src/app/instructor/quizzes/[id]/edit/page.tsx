'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { quizSchema, questionSchema, QuizFormData, QuestionFormData } from '@/lib/schemas';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import api from '@/lib/axios';
import { Quiz, Question } from '@/lib/types';
import toast from 'react-hot-toast';

export default function EditQuizPage() {
  const params = useParams();
  const router = useRouter();
  const quizId = params.id as string;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [loading, setLoading] = useState(true);

  const quizForm = useForm<QuizFormData>({ resolver: zodResolver(quizSchema) });
  const questionForm = useForm<QuestionFormData>({ resolver: zodResolver(questionSchema), defaultValues: { points: 1, sortOrder: 0 } });

  useEffect(() => {
    fetchData();
  }, [quizId]);

  const fetchData = async () => {
    try {
      const [quizRes, questionsRes] = await Promise.all([
        api.get(`/quizzes/${quizId}`),
        api.get(`/quizzes/${quizId}/questions`),
      ]);
      setQuiz(quizRes.data);
      setQuestions(questionsRes.data);
      quizForm.reset({
        title: quizRes.data.title,
        description: quizRes.data.description || '',
        timeLimitMinutes: quizRes.data.timeLimitMinutes,
      });
    } catch {
      toast.error('Failed to load quiz');
    } finally {
      setLoading(false);
    }
  };

  const onUpdateQuiz = async (data: QuizFormData) => {
    try {
      await api.put(`/quizzes/${quizId}`, data);
      toast.success('Quiz updated');
      fetchData();
    } catch {
      toast.error('Failed to update quiz');
    }
  };

  const onSubmitQuestion = async (data: QuestionFormData) => {
    try {
      if (editingQuestion) {
        await api.put(`/questions/${editingQuestion.id}`, data);
        toast.success('Question updated');
      } else {
        await api.post(`/quizzes/${quizId}/questions`, data);
        toast.success('Question added');
      }
      questionForm.reset({ points: 1, sortOrder: questions.length });
      setShowQuestionForm(false);
      setEditingQuestion(null);
      fetchData();
    } catch {
      toast.error('Failed to save question');
    }
  };

  const deleteQuestion = async (qId: number) => {
    if (!confirm('Delete this question?')) return;
    try {
      await api.delete(`/questions/${qId}`);
      toast.success('Question deleted');
      fetchData();
    } catch {
      toast.error('Failed to delete question');
    }
  };

  const editQuestion = (q: Question) => {
    setEditingQuestion(q);
    questionForm.reset({
      text: q.text,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      correctOption: q.correctOption as 'A' | 'B' | 'C' | 'D',
      points: q.points,
      sortOrder: q.sortOrder,
    });
    setShowQuestionForm(true);
  };

  if (loading) {
    return (
      <AuthGuard requiredRole="INSTRUCTOR">
        <Navbar />
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard requiredRole="INSTRUCTOR">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <button onClick={() => router.push('/instructor/dashboard')} className="text-text-secondary hover:text-text-primary text-sm mb-4 inline-flex items-center gap-1">
          ← Back to Dashboard
        </button>

        <h1 className="text-3xl font-bold mb-8">Edit Quiz</h1>

        {/* Quiz Details */}
        <form onSubmit={quizForm.handleSubmit(onUpdateQuiz)} className="card mb-8 space-y-4">
          <h2 className="text-lg font-semibold mb-2">Quiz Details</h2>
          <p className="text-sm text-text-secondary">Update basics first, then add or refine questions below.</p>
          <div>
            <label htmlFor="title" className="label">Title</label>
            <input id="title" {...quizForm.register('title')} className="input-field" />
            {quizForm.formState.errors.title && <p className="text-danger-500 text-xs mt-1">{quizForm.formState.errors.title.message}</p>}
          </div>
          <div>
            <label htmlFor="description" className="label">Description</label>
            <textarea id="description" {...quizForm.register('description')} className="input-field min-h-[80px] resize-y" />
          </div>
          <div>
            <label htmlFor="timeLimit" className="label">Time Limit (minutes)</label>
            <input id="timeLimit" type="number" {...quizForm.register('timeLimitMinutes', { valueAsNumber: true })} className="input-field" />
          </div>
          <button type="submit" className="btn-primary">Save Changes</button>
        </form>

        {/* Questions */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Questions ({questions.length})</h2>
          <button
            onClick={() => {
              setEditingQuestion(null);
              questionForm.reset({ points: 1, sortOrder: questions.length });
              setShowQuestionForm(!showQuestionForm);
            }}
            className="btn-primary text-sm"
          >
            {showQuestionForm ? 'Cancel' : '+ Add Question'}
          </button>
        </div>

        {/* Question Form */}
        {showQuestionForm && (
          <form onSubmit={questionForm.handleSubmit(onSubmitQuestion)} className="card mb-6 space-y-4 border-primary-500/20">
            <h3 className="font-semibold">{editingQuestion ? 'Edit Question' : 'New Question'}</h3>
            <div>
              <label className="label">Question Text</label>
              <textarea {...questionForm.register('text')} className="input-field min-h-[80px] resize-y" />
              {questionForm.formState.errors.text && <p className="text-danger-500 text-xs mt-1">{questionForm.formState.errors.text.message}</p>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(['A', 'B', 'C', 'D'] as const).map((opt) => (
                <div key={opt}>
                  <label className="label">Option {opt}</label>
                  <input {...questionForm.register(`option${opt}` as keyof QuestionFormData)} className="input-field" />
                  {questionForm.formState.errors[`option${opt}` as keyof QuestionFormData] && (
                    <p className="text-danger-500 text-xs mt-1">Required</p>
                  )}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Correct Answer</label>
                <select {...questionForm.register('correctOption')} className="input-field">
                  <option value="">Select...</option>
                  {['A', 'B', 'C', 'D'].map(o => <option key={o} value={o}>Option {o}</option>)}
                </select>
                {questionForm.formState.errors.correctOption && <p className="text-danger-500 text-xs mt-1">{questionForm.formState.errors.correctOption.message}</p>}
              </div>
              <div>
                <label className="label">Points</label>
                <input type="number" {...questionForm.register('points', { valueAsNumber: true })} className="input-field" />
              </div>
              <div>
                <label className="label">Sort Order</label>
                <input type="number" {...questionForm.register('sortOrder', { valueAsNumber: true })} className="input-field" />
              </div>
            </div>
            <button type="submit" className="btn-primary">
              {editingQuestion ? 'Update Question' : 'Add Question'}
            </button>
          </form>
        )}

        {/* Question List */}
        {questions.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-4xl mb-3">❓</p>
            <p className="text-text-secondary mb-4">No questions yet. Add your first question to make this quiz usable.</p>
            <button
              onClick={() => {
                setEditingQuestion(null);
                questionForm.reset({ points: 1, sortOrder: 0 });
                setShowQuestionForm(true);
              }}
              className="btn-primary"
            >
              Add First Question
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {questions.map((q, i) => (
              <div key={q.id} className="card hover:border-white/10 transition-all">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="font-medium mb-2">
                      <span className="text-primary-400 mr-2">Q{i + 1}.</span>
                      {q.text}
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {(['A', 'B', 'C', 'D'] as const).map((opt) => (
                        <div key={opt} className={`px-3 py-1.5 rounded-lg ${q.correctOption === opt ? 'bg-success-500/20 text-success-500 border border-success-500/30' : 'bg-surface-lighter text-text-secondary'}`}>
                          <span className="font-medium mr-1">{opt}.</span>
                          {q[`option${opt}` as keyof Question] as string}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-text-muted mt-2">{q.points} point{q.points > 1 ? 's' : ''}</p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => editQuestion(q)} className="btn-secondary !py-1.5 !px-3 text-xs">Edit</button>
                    <button onClick={() => deleteQuestion(q.id)} className="btn-danger !py-1.5 !px-3 text-xs">Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </AuthGuard>
  );
}
