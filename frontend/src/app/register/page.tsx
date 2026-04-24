'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, RegisterFormData } from '@/lib/schemas';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function RegisterPage() {
  const { register: registerUser } = useAuthStore();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) });

  const selectedRole = watch('role');

  const onSubmit = async (data: RegisterFormData) => {
    setLoading(true);
    try {
      await registerUser(data.email, data.password, data.fullName, data.role);
      toast.success('Account created!');
      router.push(data.role === 'INSTRUCTOR' ? '/instructor/dashboard' : '/student/dashboard');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="min-h-[85vh] flex items-center justify-center px-4 py-12">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative card w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Create Account</h1>
            <p className="text-text-secondary">Join QuizApp as a student or instructor</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label htmlFor="fullName" className="label">Full Name</label>
              <input
                id="fullName"
                type="text"
                {...register('fullName')}
                className="input-field"
                placeholder="John Doe"
                autoComplete="name"
              />
              {errors.fullName && <p className="text-danger-500 text-xs mt-1">{errors.fullName.message}</p>}
            </div>

            <div>
              <label htmlFor="email" className="label">Email</label>
              <input
                id="email"
                type="email"
                {...register('email')}
                className="input-field"
                placeholder="you@example.com"
                autoComplete="email"
              />
              {errors.email && <p className="text-danger-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="password" className="label">Password</label>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                {...register('password')}
                className="input-field"
                placeholder="••••••••"
                autoComplete="new-password"
              />
              <button
                type="button"
                className="text-xs text-text-secondary hover:text-text-primary mt-2"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? 'Hide password' : 'Show password'}
              </button>
              {errors.password && <p className="text-danger-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="label">I am a...</label>
              <div className="grid grid-cols-2 gap-3">
                {['STUDENT', 'INSTRUCTOR'].map((role) => (
                  <label
                    key={role}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border cursor-pointer transition-all duration-200 ${
                      selectedRole === role
                        ? 'border-primary-500 bg-primary-500/10 text-primary-400'
                        : 'border-white/10 bg-surface-lighter text-text-secondary hover:border-white/20'
                    }`}
                  >
                    <input type="radio" value={role} {...register('role')} className="hidden" />
                    <span className="text-lg">{role === 'STUDENT' ? '🎓' : '👨‍🏫'}</span>
                    <span className="font-medium text-sm capitalize">{role.toLowerCase()}</span>
                  </label>
                ))}
              </div>
              {errors.role && <p className="text-danger-500 text-xs mt-1">{errors.role.message}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-text-secondary text-sm mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-primary-400 hover:text-primary-300 font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
