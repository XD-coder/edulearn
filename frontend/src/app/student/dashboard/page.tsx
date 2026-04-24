'use client'

import AuthGuard from '@/components/AuthGuard'
import Navbar from '@/components/Navbar'
import { useAuthStore } from '@/stores/authStore'
import Link from 'next/link'

export default function StudentDashboard() {
  const { user } = useAuthStore()

  const actions = [
    {
      title: 'Browse Quizzes',
      description: 'Explore published quizzes and start a new attempt.',
      href: '/student/quizzes',
      cta: 'Open Quizzes',
    },
    {
      title: 'Check Latest Result',
      description: 'After submitting a quiz, review answers and score details.',
      href: '/student/attempts',
      cta: 'Go to Attempts',
    },
  ]

  return (
    <AuthGuard requiredRole="STUDENT">
      <>
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
          <section className="card">
            <h1 className="text-3xl font-bold mb-2">Student Dashboard</h1>
            <p className="text-text-secondary">Welcome, {user?.fullName}. Keep practicing and track your growth over time.</p>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            {actions.map((action) => (
              <div key={action.title} className="card">
                <h2 className="text-xl font-semibold mb-2">{action.title}</h2>
                <p className="text-text-secondary text-sm mb-4">{action.description}</p>
                <Link href={action.href} className="btn-primary inline-flex items-center text-sm">
                  {action.cta} →
                </Link>
              </div>
            ))}
          </section>

          <section className="card">
            <h2 className="text-lg font-semibold mb-2">Study Better</h2>
            <ul className="text-sm text-text-secondary space-y-1">
              <li>Attempt quizzes regularly instead of cramming once.</li>
              <li>Review wrong answers immediately to reinforce concepts.</li>
              <li>Balance speed with accuracy when time limits are enabled.</li>
            </ul>
          </section>
        </main>
      </>
    </AuthGuard>
  )
}
