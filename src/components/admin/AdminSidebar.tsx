'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ShieldCheck, Settings, Users } from 'lucide-react';

const sidebarItems = [
  { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/complaints', icon: ShieldCheck, label: 'Complaints' },
  { href: '/admin/reports', icon: Users, label: 'Reports' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-[var(--surface)]/80 backdrop-blur-xl border-r border-[var(--border)] hidden md:flex flex-col shadow-2xl">
      <div className="h-16 flex items-center px-6 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-500">Nyaya Setu Admin</span>
        </div>
      </div>
      <div className="flex-1 py-6 px-4 space-y-2">
        {sidebarItems.map((item) => {
          const isActive = pathname.startsWith(item.href) && (item.href !== '/settings' || pathname === '/settings');
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
                isActive
                  ? 'bg-gradient-to-r from-blue-500/10 to-indigo-500/10 text-blue-600 dark:text-blue-400 shadow-sm border border-blue-500/20'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--surface-dim)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--text-muted)]'}`} />
              {item.label}
            </Link>
          );
        })}
      </div>
      <div className="p-4 border-t border-[var(--border)]">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-4 text-white shadow-lg relative overflow-hidden group cursor-pointer hover:shadow-blue-500/25 transition-all duration-300">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay group-hover:opacity-20 transition-opacity"></div>
          <p className="text-xs font-semibold uppercase tracking-wider opacity-80">System Status</p>
          <div className="flex items-center gap-2 mt-1">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.8)]"></div>
            <p className="text-sm font-bold">All Systems Nominal</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
