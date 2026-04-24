'use client';

import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="relative overflow-hidden">
        {/* Hero Section */}
        <section className="relative min-h-[90vh] flex items-center justify-center px-4">
          {/* Animated background elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-500/5 rounded-full blur-3xl" />
          </div>

          <div className="relative z-10 max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 mb-8 backdrop-blur-sm">
              <span className="w-2 h-2 bg-success-500 rounded-full animate-pulse" />
              <span className="text-sm text-text-secondary">Modern Quiz Platform</span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-tight mb-6">
              Create & Take{' '}
              <span className="gradient-text">Quizzes</span>{' '}
              with Ease
            </h1>

            <p className="text-lg sm:text-xl text-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed">
              An elegant platform for instructors to create assessments and students to challenge themselves.
              Real-time grading, instant results, beautiful experience.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register" className="btn-primary text-lg !py-3.5 !px-8 w-full sm:w-auto text-center">
                Start for Free →
              </Link>
              <Link href="/login" className="btn-secondary text-lg !py-3.5 !px-8 w-full sm:w-auto text-center">
                Sign In
              </Link>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-24 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-4">Everything You Need</h2>
            <p className="text-text-secondary text-center mb-16 max-w-lg mx-auto">
              A powerful toolkit for creating, managing, and taking quizzes
            </p>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  icon: '✍️',
                  title: 'Create Quizzes',
                  desc: 'Build multiple-choice quizzes with custom scoring, time limits, and instant publishing.',
                },
                {
                  icon: '📊',
                  title: 'Instant Grading',
                  desc: 'Automatic grading with detailed results. Students see scores immediately after submission.',
                },
                {
                  icon: '📈',
                  title: 'Track Progress',
                  desc: 'Dashboard with attempt history, average scores, and performance tracking.',
                },
              ].map((feature, i) => (
                <div
                  key={i}
                  className="card group hover:border-primary-500/30 hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-text-secondary text-sm leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 px-4">
          <div className="max-w-3xl mx-auto text-center card glass">
            <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
            <p className="text-text-secondary mb-8">
              Join as an instructor to create quizzes or as a student to test your knowledge.
            </p>
            <div className="grid sm:grid-cols-2 gap-4 text-left mb-8">
              <div className="rounded-xl border border-white/10 bg-surface-lighter/40 p-4">
                <p className="font-semibold mb-1">For Instructors</p>
                <p className="text-sm text-text-secondary">Create and manage quizzes, then publish when ready.</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-surface-lighter/40 p-4">
                <p className="font-semibold mb-1">For Students</p>
                <p className="text-sm text-text-secondary">Attempt quizzes, get instant scores, and review your answers.</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Link href="/register" className="btn-primary text-lg !py-3 !px-8 inline-block">
                Create Free Account
              </Link>
              <Link href="/login" className="btn-secondary text-lg !py-3 !px-8 inline-block">
                I Already Have an Account
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/5 py-8 px-4 text-center">
          <p className="text-text-muted text-sm">© 2026 QuizApp. Built with Next.js & Spring Boot.</p>
        </footer>
      </main>
    </>
  );
}
