'use client';

import { useUiStore, dict } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { Shield, Sun, Moon, Languages, LogOut, User, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

export default function TopBar() {
  const { language, setLanguage, theme, toggleTheme } = useUiStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const t = dict[language];
  const router = useRouter();
  const pathname = usePathname();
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

  if (pathname.startsWith('/admin')) return null;

  return (
    <header className="sticky top-0 z-50 bg-[var(--surface)]/80 backdrop-blur-xl border-b border-[var(--border)]">
      <div className="flex items-center justify-between px-4 h-14">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-[15px] tracking-tight" style={{color:'var(--text-primary)'}}>
            {t.app_name}
          </span>
        </Link>

        <div className="flex items-center gap-1">
          {/* Language toggle pill */}
          <button
            onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors"
            style={{background:'var(--surface-dim)', color:'var(--text-secondary)'}}
          >
            <Languages className="w-3.5 h-3.5" />
            {language === 'en' ? 'EN' : 'हि'}
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-full transition-colors hover:opacity-80"
            style={{color:'var(--text-secondary)'}}
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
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
                {user.role === 'admin' ? 'Admin' : 'User'}
              </button>

              {/* Dropdown */}
              {showMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                  <div className="absolute right-0 top-full mt-2 w-48 card p-2 z-50 shadow-xl" style={{background:'var(--surface)'}}>
                    <div className="px-3 py-2 border-b" style={{borderColor:'var(--border)'}}>
                      <p className="text-xs font-bold" style={{color:'var(--text-primary)'}}>
                        {user.role === 'admin' ? '🛡️ Admin Mode' : '👤 User Mode'}
                      </p>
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
          ) : mounted ? (
            <Link
              href="/login"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold transition hover:bg-blue-700 active:scale-[0.97] ml-2"
            >
              <User className="w-3.5 h-3.5" />
              Login
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}
