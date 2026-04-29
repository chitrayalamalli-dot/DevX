'use client';

import Link from 'next/link';
import { useUiStore, dict } from '../store/uiStore';
import { useAuthStore } from '../store/authStore';
import { ShieldAlert, Sun, Moon, Languages, LogOut, User, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Navbar() {
  const { language, setLanguage, theme, toggleTheme } = useUiStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const t = dict[language];
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleLogout = () => {
    logout();
    setShowMenu(false);
    router.push('/login');
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-blue-600 dark:text-blue-400">
          <ShieldAlert className="w-5 h-5" />
          <span>{t.app_name}</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition text-xs font-bold"
            style={{color:'var(--text-secondary)'}}
          >
            {language === 'en' ? 'EN' : 'हि'}
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-gray-300" />}
          </button>

          {/* Auth Button */}
          {mounted && isAuthenticated && user ? (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                  user.role === 'admin'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                    : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                }`}
              >
                {user.role === 'admin' ? <ShieldCheck className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                {user.name || (user.role === 'admin' ? 'Admin' : 'User')}
              </button>

              {/* Dropdown */}
              {showMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                  <div className="absolute right-0 top-full mt-2 w-56 card p-2 z-50 shadow-xl">
                    <div className="px-3 py-2 border-b" style={{borderColor:'var(--border)'}}>
                      <p className="text-xs font-bold" style={{color:'var(--text-primary)'}}>
                        {user.role === 'admin' ? '🛡️ ' : '👤 '}{user.name || 'Citizen'}
                      </p>
                      {user.email && (
                        <p className="text-[10px] mt-0.5 truncate" style={{color:'var(--text-muted)'}}>
                          {user.email}
                        </p>
                      )}
                      <p className="text-[10px] mt-0.5" style={{color:'var(--text-muted)'}}>
                        {user.role === 'admin' ? 'Full access to all complaints' : 'Report & track complaints'}
                      </p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2.5 mt-1 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold transition hover:bg-blue-700 active:scale-[0.97]"
            >
              <User className="w-3.5 h-3.5" />
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
