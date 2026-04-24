'use client'

import AuthGuard from '@/components/AuthGuard'
import Navbar from '@/components/Navbar'
import { useAuthStore } from '@/stores/authStore'
import Link from 'next/link'

export default function InstructorDashboard() {
  const { user } = useAuthStore()

  const actions = [
    {
      title: 'Create Quiz',
      description: 'Start a new assessment and add questions in minutes.',
      href: '/instructor/quizzes/new',
      cta: 'Create Now',
    },
    {
      title: 'Manage Quizzes',
      description: 'Edit, publish, or remove your existing quizzes.',
      href: '/instructor/quizzes',
      cta: 'Open My Quizzes',
    },
  ]

  return (
    <AuthGuard requiredRole="INSTRUCTOR">
      <>
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
          <section className="card">
            <h1 className="text-3xl font-bold mb-2">Instructor Dashboard</h1>
            <p className="text-text-secondary">
              Welcome back, {user?.fullName}. Manage quizzes, publish updates, and keep your class engaged.
            </p>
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
            <h2 className="text-lg font-semibold mb-2">Quick Tips</h2>
            <ul className="text-sm text-text-secondary space-y-1">
              <li>Publish only after adding enough questions to avoid student confusion.</li>
              <li>Use clear question wording and one unambiguous correct option.</li>
              <li>Set a time limit only when speed is part of the assessment goal.</li>
            </ul>
          </section>
        </main>
      </>
    </AuthGuard>
  )
}
