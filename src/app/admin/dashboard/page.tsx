'use client';

import { useUiStore, dict } from '@/store/uiStore';
import { useComplaintStore } from '@/store/complaintStore';
import { useAuthStore } from '@/store/authStore';
import { ShieldAlert, AlertTriangle, CheckCircle2, Clock, Activity, Users } from 'lucide-react';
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
    <div className="px-4 py-6 space-y-6">
      {/* Welcome Banner */}
      <div className="card p-5 bg-gradient-to-br from-gray-800 to-gray-900 text-white border-0 shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-xl font-bold mb-1">Admin Dashboard</h1>
          <p className="text-gray-300 text-sm">Welcome back, {user?.name || 'Admin'}</p>
        </div>
        <ShieldAlert className="absolute -right-4 -bottom-4 w-32 h-32 text-white opacity-10" />
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card p-4 flex flex-col justify-center">
          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 mb-2">
            <Activity className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold" style={{color:'var(--text-primary)'}}>{totalComplaints}</p>
          <p className="text-xs" style={{color:'var(--text-muted)'}}>Total Reports</p>
        </div>
        <div className="card p-4 flex flex-col justify-center border-l-4 border-l-orange-500">
          <div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 mb-2">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold text-orange-600">{highPriorityCount}</p>
          <p className="text-xs" style={{color:'var(--text-muted)'}}>High Priority</p>
        </div>
      </div>

      {/* Status Breakdown */}
      <div>
        <h2 className="text-sm font-bold mb-3" style={{color:'var(--text-secondary)'}}>Status Breakdown</h2>
        <div className="space-y-3">
          <Link href="/admin/complaints" className="card p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <span className="font-semibold" style={{color:'var(--text-primary)'}}>Pending</span>
            </div>
            <span className="text-lg font-bold text-blue-600">{pendingCount}</span>
          </Link>
          <Link href="/admin/complaints" className="card p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
              <span className="font-semibold" style={{color:'var(--text-primary)'}}>In Progress</span>
            </div>
            <span className="text-lg font-bold text-yellow-600">{inProgressCount}</span>
          </Link>
          <Link href="/admin/complaints" className="card p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <span className="font-semibold" style={{color:'var(--text-primary)'}}>Resolved</span>
            </div>
            <span className="text-lg font-bold text-emerald-600">{resolvedCount}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
