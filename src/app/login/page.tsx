'use client';

import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { ShieldAlert, ShieldCheck, User } from 'lucide-react';
import { useEffect } from 'react';

export default function LoginPage() {
  const { login, loginAsAdmin, isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) router.replace('/');
  }, [isAuthenticated, router]);

  const handleUser = () => {
    login('user', 'User');
    router.push('/');
  };

  const handleAdmin = () => {
    loginAsAdmin('admin');
    router.push('/');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12" style={{background:'var(--bg)'}}>
      {/* Logo */}
      <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center mb-6 shadow-xl">
        <ShieldAlert className="w-10 h-10 text-white" />
      </div>

      <h1 className="text-2xl font-extrabold mb-1" style={{color:'var(--text-primary)'}}>Nyaya Setu</h1>
      <p className="text-sm mb-10" style={{color:'var(--text-muted)'}}>Speak up safely. See real change.</p>

      {/* Role Selection */}
      <div className="w-full max-w-sm space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-center" style={{color:'var(--text-muted)'}}>
          Choose how to continue
        </p>

        {/* User Card */}
        <button
          onClick={handleUser}
          className="w-full card p-6 flex items-center gap-4 transition-all active:scale-[0.97] hover:shadow-lg hover:ring-2 hover:ring-blue-400"
        >
          <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
            <User className="w-7 h-7 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-left flex-1">
            <p className="text-base font-bold" style={{color:'var(--text-primary)'}}>Continue as User</p>
            <p className="text-xs mt-0.5" style={{color:'var(--text-muted)'}}>Report complaints, track status, verify issues</p>
          </div>
          <div className="text-2xl">👤</div>
        </button>

        {/* Admin Card */}
        <button
          onClick={handleAdmin}
          className="w-full card p-6 flex items-center gap-4 transition-all active:scale-[0.97] hover:shadow-lg hover:ring-2 hover:ring-emerald-400"
        >
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-left flex-1">
            <p className="text-base font-bold" style={{color:'var(--text-primary)'}}>Continue as Admin</p>
            <p className="text-xs mt-0.5" style={{color:'var(--text-muted)'}}>Manage complaints, update status, view reports</p>
          </div>
          <div className="text-2xl">🛡️</div>
        </button>

        {/* Anonymous option */}
        <div className="pt-2 text-center">
          <button
            onClick={handleUser}
            className="text-xs font-medium underline underline-offset-2 transition"
            style={{color:'var(--text-muted)'}}
          >
            Or continue anonymously →
          </button>
        </div>
      </div>

      {/* Footer */}
      <p className="mt-12 text-[10px] text-center" style={{color:'var(--text-muted)'}}>
        Your identity is always protected 🔒
      </p>
    </div>
  );
}
