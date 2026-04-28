'use client';

import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { Bell, LogOut, Search, Sun, Moon } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AdminNavbar() {
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useUiStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="h-16 bg-[var(--surface)]/80 backdrop-blur-xl border-b border-[var(--border)] flex items-center justify-between px-6 sticky top-0 z-40 shadow-sm">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-64 hidden sm:block">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input 
            type="text" 
            placeholder="Search complaints, IDs..." 
            className="w-full bg-[var(--surface-dim)] border border-[var(--border)] rounded-full py-1.5 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-[var(--text-primary)]"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-full hover:bg-[var(--surface-dim)] transition-colors text-[var(--text-secondary)]">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-[var(--surface)]"></span>
        </button>
        <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-[var(--surface-dim)] transition-colors text-[var(--text-secondary)]">
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
        
        <div className="h-6 w-px bg-[var(--border)] mx-1"></div>
        
        <div className="flex items-center gap-2 pl-1">
          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 font-bold border border-blue-200 dark:border-blue-800">
            {user?.name?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-[var(--text-primary)] leading-tight">{user?.name || 'Admin User'}</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Moderator</p>
          </div>
        </div>
        
        <button onClick={handleLogout} className="p-2 ml-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors" title="Logout">
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
