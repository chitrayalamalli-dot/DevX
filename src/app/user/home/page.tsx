'use client';

import { useUiStore, dict } from '@/store/uiStore';
import { useComplaintStore } from '@/store/complaintStore';
import { useAuthStore } from '@/store/authStore';
import { ShieldAlert, PlusCircle, Search, Users, Activity } from 'lucide-react';
import Link from 'next/link';

export default function UserHome() {
  const { language } = useUiStore();
  const t = dict[language];
  const { user } = useAuthStore();
  const { complaints } = useComplaintStore();

  const userComplaints = complaints.filter(c => c.id.startsWith('CMP')); // Just showing some stats
  const resolvedCount = complaints.filter(c => c.status === 'resolved').length;

  return (
    <div className="px-4 py-6 space-y-6">
      {/* Welcome Banner */}
      <div className="card p-5 bg-gradient-to-br from-blue-600 to-emerald-600 text-white border-0 shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-xl font-bold mb-1">Welcome back, {user?.name || 'Citizen'}</h1>
          <p className="text-blue-100 text-sm">Your voice makes the community safer.</p>
        </div>
        <ShieldAlert className="absolute -right-4 -bottom-4 w-32 h-32 text-white opacity-10" />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-bold mb-3" style={{color:'var(--text-secondary)'}}>Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3">
          <Link href="/user/complaint" className="card p-4 flex flex-col items-center justify-center text-center gap-2 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition">
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <PlusCircle className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold" style={{color:'var(--text-primary)'}}>{t.speak_complaint}</span>
          </Link>

          <Link href="/user/track" className="card p-4 flex flex-col items-center justify-center text-center gap-2 hover:bg-emerald-50 dark:hover:bg-emerald-900/10 transition">
            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Search className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold" style={{color:'var(--text-primary)'}}>{t.track_my_complaint}</span>
          </Link>

          <Link href="/user/community" className="card p-4 flex flex-col items-center justify-center text-center gap-2 hover:bg-purple-50 dark:hover:bg-purple-900/10 transition">
            <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold" style={{color:'var(--text-primary)'}}>{t.community}</span>
          </Link>
        </div>
      </div>

      {/* Community Stats */}
      <div>
        <h2 className="text-sm font-bold mb-3" style={{color:'var(--text-secondary)'}}>Platform Impact</h2>
        <div className="card p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold" style={{color:'var(--text-primary)'}}>{complaints.length} Total Issues</p>
              <p className="text-xs" style={{color:'var(--text-muted)'}}>Reported by community</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-emerald-600">{resolvedCount}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider" style={{color:'var(--text-muted)'}}>Resolved</p>
          </div>
        </div>
      </div>
    </div>
  );
}
