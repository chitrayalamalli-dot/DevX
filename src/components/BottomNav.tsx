'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Users, ShieldCheck, Settings, PlusCircle, LayoutDashboard } from 'lucide-react';
import { useUiStore, dict } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { useEffect, useState } from 'react';

const userNavItems = [
  { href: '/user/home', icon: Home, labelKey: 'home' as const },
  { href: '/user/complaint', icon: PlusCircle, labelKey: 'speak_complaint' as const },
  { href: '/user/track', icon: Search, labelKey: 'track' as const },
  { href: '/user/community', icon: Users, labelKey: 'community' as const },
  { href: '/settings', icon: Settings, labelKey: 'settings' as const },
];

const adminNavItems = [
  { href: '/admin/dashboard', icon: LayoutDashboard, labelKey: 'home' as const },
  { href: '/admin/complaints', icon: ShieldCheck, labelKey: 'admin' as const },
  { href: '/settings', icon: Settings, labelKey: 'settings' as const },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { language } = useUiStore();
  const t = dict[language];
  const { user, isAuthenticated } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  if (!mounted || !isAuthenticated || pathname.startsWith('/admin')) return null;

  const navItems = user?.role === 'admin' ? adminNavItems : userNavItems;

  return (
    <nav className="bottom-nav">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all"
            >
              <div className={`p-1.5 rounded-xl transition-all ${
                isActive
                  ? 'bg-blue-100 dark:bg-blue-900/40'
                  : ''
              }`}>
                <Icon
                  className={`w-5 h-5 transition-colors ${
                    isActive
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-[var(--text-muted)]'
                  }`}
                />
              </div>
              <span className={`text-[10px] font-medium ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-[var(--text-muted)]'
              }`}>
                {t[item.labelKey as keyof typeof t] || item.labelKey}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
