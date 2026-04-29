'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Mail, Lock, AlertCircle, ArrowLeft, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { ADMIN_EMAILS } from '@/lib/adminWhitelist';

export default function AdminLoginPage() {
  const { loginAdmin, isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // If already authenticated as admin, redirect
  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      router.replace('/admin/dashboard');
    } else if (isAuthenticated && user?.role === 'user') {
      router.replace('/user/home');
    }
  }, [isAuthenticated, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await loginAdmin(email, password);

    if (!result.ok) {
      setError(result.error || 'Login failed.');
      setLoading(false);
      return;
    }

    router.push('/admin/dashboard');
  };

  const input =
    'w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl py-4 pl-12 pr-4 text-base font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 relative">
      {/* Background */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center" />
      <div className="absolute inset-0 bg-indigo-900/85 backdrop-blur-sm mix-blend-multiply" />
      <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/80 to-transparent" />

      <div className="relative z-10 w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">

        {/* Back to User Login */}
        <button
          onClick={() => router.push('/login')}
          className="mb-6 flex items-center gap-2 text-white/60 hover:text-white transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back to User Login
        </button>

        {/* Logo */}
        <div className="flex flex-col items-center mb-8 text-white">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center mb-4 shadow-xl shadow-indigo-500/30">
            <ShieldAlert className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Nyaya Setu</h1>
          <div className="flex items-center gap-2 mt-2 bg-indigo-500/20 border border-indigo-400/30 rounded-full px-4 py-1.5">
            <ShieldCheck className="w-4 h-4 text-indigo-300" />
            <span className="text-indigo-200 text-sm font-bold tracking-wide">ADMIN PORTAL</span>
          </div>
        </div>

        {/* Admin Auth Card */}
        <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-indigo-200/20">

          <div className="mb-6">
            <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">Admin Sign In</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Restricted access — authorized personnel only
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="flex items-start gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl px-4 py-3 mb-5">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm font-semibold text-red-700 dark:text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Admin Email */}
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                placeholder="Admin Email Address"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                className={input}
                required
                autoComplete="username"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Admin Password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                className={`${input} pr-12`}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-lg shadow-lg shadow-indigo-500/30 hover:from-indigo-700 hover:to-purple-700 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" /> Sign In as Admin
                </>
              )}
            </button>
          </form>

          {/* Authorized emails hint (remove in production) */}
          <div className="mt-6 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800/30">
            <p className="text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Authorized Admin Emails
            </p>
            <div className="space-y-1">
              {ADMIN_EMAILS.map(e => (
                <p key={e} className="text-xs font-mono text-indigo-600 dark:text-indigo-300">{e}</p>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-white/30 text-xs mt-6">
          🔒 This page is restricted. Unauthorized access attempts are logged.
        </p>
      </div>
    </div>
  );
}
