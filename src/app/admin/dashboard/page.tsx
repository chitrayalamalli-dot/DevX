'use client';

import { useUiStore, dict } from '@/store/uiStore';
import { useComplaintStore } from '@/store/complaintStore';
import { useAuthStore } from '@/store/authStore';
import { ShieldAlert, AlertTriangle, CheckCircle2, Clock, Activity, ArrowRight, BarChart3, Users } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
  const { language } = useUiStore();
  const t = dict[language];
  const { user } = useAuthStore();
  const { complaints } = useComplaintStore();

  const totalComplaints = complaints.length;
  const pendingCount = complaints.filter(c => c.status === 'received').length;
  const inProgressCount = complaints.filter(c => c.status === 'in_progress').length;
  const resolvedCount = complaints.filter(c => c.status === 'resolved').length;
  const highPriorityCount = complaints.filter(c => c.verification_count > 10).length;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-8 shadow-2xl border border-white/10 group">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 mix-blend-overlay"></div>
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-blue-500/30 rounded-full blur-3xl group-hover:bg-blue-400/40 transition-colors duration-700"></div>
        
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-4">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-semibold tracking-wider uppercase text-emerald-100">Live Dashboard</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Welcome back, {user?.name?.split(' ')[0] || 'Admin'}</h1>
          <p className="text-blue-100/80 max-w-xl text-sm md:text-base">Monitor civic grievances, manage resource allocation, and track resolution metrics across the entire platform in real-time.</p>
        </div>
        <BarChart3 className="absolute right-8 bottom-8 w-32 h-32 text-white/5 transform rotate-12 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-700" />
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[var(--surface)]/60 backdrop-blur-xl border border-[var(--border)] p-6 rounded-3xl shadow-sm hover:shadow-lg transition-all duration-300 group hover:-translate-y-1">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
              <Activity className="w-6 h-6" />
            </div>
          </div>
          <div>
            <p className="text-4xl font-bold text-[var(--text-primary)] mb-1">{totalComplaints}</p>
            <p className="text-sm font-semibold text-[var(--text-muted)]">Total Reports</p>
          </div>
        </div>

        <div className="bg-[var(--surface)]/60 backdrop-blur-xl border border-red-500/20 p-6 rounded-3xl shadow-sm hover:shadow-red-500/10 transition-all duration-300 group hover:-translate-y-1 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-2xl"></div>
          <div className="flex items-start justify-between mb-4 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-500/20 to-orange-500/20 flex items-center justify-center text-red-600 dark:text-red-400 group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-red-600 bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded-lg flex items-center gap-1">
              🔥 Action Needed
            </span>
          </div>
          <div className="relative z-10">
            <p className="text-4xl font-bold text-red-600 dark:text-red-400 mb-1">{highPriorityCount}</p>
            <p className="text-sm font-semibold text-[var(--text-muted)]">High Priority</p>
          </div>
        </div>

        <div className="bg-[var(--surface)]/60 backdrop-blur-xl border border-emerald-500/20 p-6 rounded-3xl shadow-sm hover:shadow-emerald-500/10 transition-all duration-300 group hover:-translate-y-1 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl"></div>
          <div className="flex items-start justify-between mb-4 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-1 rounded-lg">
              +12% vs last week
            </span>
          </div>
          <div className="relative z-10">
            <p className="text-4xl font-bold text-emerald-600 dark:text-emerald-400 mb-1">{resolvedCount}</p>
            <p className="text-sm font-semibold text-[var(--text-muted)]">Resolved</p>
          </div>
        </div>
        
        <div className="bg-[var(--surface)]/60 backdrop-blur-xl border border-[var(--border)] p-6 rounded-3xl shadow-sm hover:shadow-lg transition-all duration-300 group hover:-translate-y-1">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div>
            <p className="text-4xl font-bold text-[var(--text-primary)] mb-1">1,204</p>
            <p className="text-sm font-semibold text-[var(--text-muted)]">Total Users</p>
          </div>
        </div>
      </div>

      {/* Detailed Status Breakdown */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Resolution Pipeline</h2>
          <Link href="/admin/complaints" className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 group transition-colors">
            View All Reports <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/admin/complaints" className="bg-[var(--surface)]/80 backdrop-blur-xl border border-[var(--border)] p-5 rounded-2xl flex items-center justify-between hover:bg-[var(--surface-dim)] transition-colors group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Clock className="w-5 h-5" />
              </div>
              <span className="font-semibold text-[var(--text-primary)]">Pending Review</span>
            </div>
            <span className="text-xl font-bold text-[var(--text-primary)]">{pendingCount}</span>
          </Link>
          <Link href="/admin/complaints" className="bg-[var(--surface)]/80 backdrop-blur-xl border border-[var(--border)] p-5 rounded-2xl flex items-center justify-between hover:bg-[var(--surface-dim)] transition-colors group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Activity className="w-5 h-5" />
              </div>
              <span className="font-semibold text-[var(--text-primary)]">In Progress</span>
            </div>
            <span className="text-xl font-bold text-[var(--text-primary)]">{inProgressCount}</span>
          </Link>
          <Link href="/admin/complaints" className="bg-[var(--surface)]/80 backdrop-blur-xl border border-[var(--border)] p-5 rounded-2xl flex items-center justify-between hover:bg-[var(--surface-dim)] transition-colors group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <span className="font-semibold text-[var(--text-primary)]">Resolved</span>
            </div>
            <span className="text-xl font-bold text-[var(--text-primary)]">{resolvedCount}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
