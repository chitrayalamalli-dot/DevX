'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useUiStore, dict } from '@/store/uiStore';
import { useRouter } from 'next/navigation';
import {
  ShieldAlert, User, ShieldCheck, Phone, Mail, Lock,
  UserCircle, Globe, AlertCircle, Eye, EyeOff, ArrowRight,
} from 'lucide-react';

export default function LoginPage() {
  const { loginUser, isAuthenticated } = useAuthStore();
  const { language, setLanguage } = useUiStore();
  const t = dict[language];
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
  });

  useEffect(() => {
    if (isAuthenticated) router.replace('/');
  }, [isAuthenticated, router]);

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Basic client-side validation
    if (!isLogin && formData.name.trim().length < 3) {
      setError('Name must be at least 3 characters.');
      setLoading(false);
      return;
    }

    const result = await loginUser(
      isLogin ? 'Citizen' : formData.name,
      formData.email,
      formData.phone,
      formData.password,
    );

    if (!result.ok) {
      setError(result.error || 'Login failed. Please try again.');
      setLoading(false);
      return;
    }

    router.push('/');
  };

  const handleGuest = async () => {
    setLoading(true);
    await loginUser('Guest Citizen', '', '', '');
    router.push('/');
  };

  const input =
    'w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl py-4 pl-12 pr-4 text-base font-medium focus:ring-2 focus:ring-blue-500 outline-none transition';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 relative">
      {/* Background */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1517732306149-e8f829eb588a?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center" />
      <div className="absolute inset-0 bg-blue-900/80 backdrop-blur-sm mix-blend-multiply" />
      <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/80 to-transparent" />

      <div className="relative z-10 w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">

        {/* Language Selection */}
        <div className="flex justify-center gap-2 mb-6 flex-wrap">
          {(['en', 'hi', 'kn', 'ta', 'te'] as const).map(lang => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 transition-all ${
                language === lang
                  ? 'bg-blue-500 text-white shadow-lg scale-105'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              <Globe className="w-4 h-4" />
              {lang === 'en' ? 'English' : lang === 'hi' ? 'हिंदी' : lang === 'kn' ? 'ಕನ್ನಡ' : lang === 'ta' ? 'தமிழ்' : 'తెలుగు'}
            </button>
          ))}
        </div>

        {/* Logo */}
        <div className="flex flex-col items-center mb-8 text-white">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-400 to-emerald-400 flex items-center justify-center mb-4 shadow-xl shadow-blue-500/20">
            <ShieldAlert className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t.app_name || 'Nyaya Setu'}</h1>
          <p className="text-blue-100/80 mt-1 font-medium">{t.slogan}</p>
        </div>

        {/* Auth Card */}
        <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/20">

          {/* Login / Register Toggle */}
          <div className="flex p-1 bg-gray-100 dark:bg-gray-800 rounded-2xl mb-6">
            <button
              onClick={() => { setIsLogin(true); setError(''); }}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${isLogin ? 'bg-white dark:bg-gray-700 text-blue-600 shadow' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {t.login || 'Login'}
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(''); }}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${!isLogin ? 'bg-white dark:bg-gray-700 text-blue-600 shadow' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {t.signup || 'Sign Up'}
            </button>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="flex items-start gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl px-4 py-3 mb-4">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm font-medium text-red-700 dark:text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Full Name — shown on sign-up */}
            {!isLogin && (
              <div className="relative">
                <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder={t.full_name || 'Full Name'}
                  value={formData.name}
                  onChange={handleChange('name')}
                  className={input}
                  required
                  minLength={3}
                />
              </div>
            )}

            {/* Email — required for sign-up, optional for login */}
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                placeholder={isLogin ? (t.email_optional || 'Email') : (t.email_optional || 'Email Address')}
                value={formData.email}
                onChange={handleChange('email')}
                className={input}
                required={!isLogin}
              />
            </div>

            {/* Phone Number */}
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="tel"
                placeholder={t.phone_number || 'Phone Number'}
                value={formData.phone}
                onChange={handleChange('phone')}
                className={input}
                required
              />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder={t.password || 'Password'}
                value={formData.password}
                onChange={handleChange('password')}
                className={`${input} pr-12`}
                required
                minLength={6}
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
              className="w-full py-4 rounded-2xl bg-blue-600 text-white font-bold text-lg shadow-lg shadow-blue-500/30 hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {isLogin ? (t.login || 'Login') : (t.create_account || 'Create Account')}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex flex-col gap-3">
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-x-0 h-px bg-gray-200 dark:bg-gray-700" />
              <span className="relative bg-white dark:bg-gray-900 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{t.or || 'or'}</span>
            </div>

            <button
              onClick={handleGuest}
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold text-lg hover:bg-gray-200 dark:hover:bg-gray-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <User className="w-5 h-5" /> {t.continue_guest || 'Continue as Guest'}
            </button>
          </div>
        </div>

        {/* Admin Login Link */}
        <button
          onClick={() => router.push('/admin/login')}
          className="mt-8 mx-auto flex items-center gap-2 text-white/50 hover:text-white/80 transition-colors text-xs font-medium"
        >
          <ShieldCheck className="w-4 h-4" /> {t.admin_access || 'Admin Login'}
        </button>
      </div>
    </div>
  );
}
