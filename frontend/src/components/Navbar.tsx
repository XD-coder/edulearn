'use client';

import { useAuthStore } from '@/stores/authStore';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Navbar() {
  const { user, isAuthenticated, logout, hydrate } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const dashboardPath = user?.role === 'INSTRUCTOR' ? '/instructor/dashboard' : '/student/dashboard';

  return (
    <nav className="glass sticky top-0 z-50 border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30 group-hover:shadow-primary-500/50 transition-all duration-300">
              <span className="text-white font-bold text-lg">Q</span>
            </div>
            <span className="text-xl font-bold gradient-text">QuizApp</span>
          </Link>

          <div className="flex items-center gap-4">
            {isAuthenticated && user ? (
              <>
                <Link href={dashboardPath} className="text-text-secondary hover:text-text-primary transition-colors text-sm font-medium">
                  Dashboard
                </Link>
                {user.role === 'INSTRUCTOR' && (
                  <Link href="/instructor/quizzes" className="text-text-secondary hover:text-text-primary transition-colors text-sm font-medium">
                    My Quizzes
                  </Link>
                )}
                {user.role === 'STUDENT' && (
                  <Link href="/student/quizzes" className="text-text-secondary hover:text-text-primary transition-colors text-sm font-medium">
                    Browse Quizzes
                  </Link>
                )}
                {user.role === 'STUDENT' && (
                  <Link href="/student/attempts" className="text-text-secondary hover:text-text-primary transition-colors text-sm font-medium">
                    My Submissions
                  </Link>
                )}
                <div className="flex items-center gap-3 ml-2">
                  <div className="text-right">
                    <p className="text-sm font-medium text-text-primary">{user.fullName}</p>
                    <p className="text-xs text-text-muted capitalize">{user.role.toLowerCase()}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-sm text-text-muted hover:text-danger-500 transition-colors font-medium"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link href="/login" className="text-text-secondary hover:text-text-primary transition-colors text-sm font-medium">
                  Login
                </Link>
                <Link href="/register" className="btn-primary text-sm !py-2 !px-4">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
