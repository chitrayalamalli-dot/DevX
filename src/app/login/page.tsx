'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useUiStore, dict } from '@/store/uiStore';
import { useRouter } from 'next/navigation';
import { ShieldAlert, User, ShieldCheck, Phone, Mail, Lock, UserCircle, Globe } from 'lucide-react';

export default function LoginPage() {
  const { login, loginAsAdmin, isAuthenticated } = useAuthStore();
  const { language, setLanguage } = useUiStore();
  const t = dict[language];
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', password: '' });

  useEffect(() => {
    if (isAuthenticated) router.replace('/');
  }, [isAuthenticated, router]);

  const handleUserAuth = (e: React.FormEvent) => {
    e.preventDefault();
    login('user', formData.name || 'Citizen');
    router.push('/');
  };

  const handleGuest = () => {
    login('user', 'Guest Citizen');
    router.push('/');
  };

  const handleAdmin = () => {
    loginAsAdmin('admin');
    router.push('/admin/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 relative">
      {/* Background */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1517732306149-e8f829eb588a?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center"></div>
      <div className="absolute inset-0 bg-blue-900/80 backdrop-blur-sm mix-blend-multiply"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/80 to-transparent"></div>

      <div className="relative z-10 w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* Language Selection */}
        <div className="flex justify-center gap-2 mb-6">
          {(['en', 'hi', 'te'] as const).map(lang => (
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
              {lang === 'en' ? 'English' : lang === 'hi' ? 'हिंदी' : 'తెలుగు'}
            </button>
          ))}
        </div>

        {/* Logo */}
        <div className="flex flex-col items-center mb-8 text-white">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-400 to-emerald-400 flex items-center justify-center mb-4 shadow-xl shadow-blue-500/20">
            <ShieldAlert className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Nyaya Setu</h1>
          <p className="text-blue-100/80 mt-1 font-medium">{t.slogan}</p>
        </div>

        {/* Auth Card */}
        <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/20">
          
          {/* Toggle */}
          <div className="flex p-1 bg-gray-100 dark:bg-gray-800 rounded-2xl mb-6">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${isLogin ? 'bg-white dark:bg-gray-700 text-blue-600 shadow' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${!isLogin ? 'bg-white dark:bg-gray-700 text-blue-600 shadow' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleUserAuth} className="space-y-4">
            {!isLogin && (
              <div className="relative">
                <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl py-4 pl-12 pr-4 text-base font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                  required={!isLogin}
                />
              </div>
            )}
            
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="tel"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl py-4 pl-12 pr-4 text-base font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>

            {!isLogin && (
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  placeholder="Email (Optional)"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl py-4 pl-12 pr-4 text-base font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            )}

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                placeholder="Password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl py-4 pl-12 pr-4 text-base font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>

            <button type="submit" className="w-full py-4 rounded-2xl bg-blue-600 text-white font-bold text-lg shadow-lg shadow-blue-500/30 hover:bg-blue-700 active:scale-[0.98] transition-all">
              {isLogin ? 'Login' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 flex flex-col gap-3">
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-x-0 h-px bg-gray-200 dark:bg-gray-700"></div>
              <span className="relative bg-white dark:bg-gray-900 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">OR</span>
            </div>

            <button onClick={handleGuest} className="w-full py-4 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold text-lg hover:bg-gray-200 dark:hover:bg-gray-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
              <User className="w-5 h-5" /> Continue as Guest
            </button>
          </div>
        </div>

        {/* Hidden Admin Login (Double tap logo or hidden button for hackathon purposes) */}
        <button onClick={handleAdmin} className="mt-8 mx-auto flex items-center gap-2 text-white/50 hover:text-white/80 transition-colors text-xs font-medium">
          <ShieldCheck className="w-4 h-4" /> Admin Access
        </button>
      </div>
    </div>
  );
}
