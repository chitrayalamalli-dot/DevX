'use client';

import { useState } from 'react';
import { useComplaintStore } from '@/store/complaintStore';
import { Shield, Filter, AlertTriangle, Clock, CheckCircle2, RefreshCw, ChevronRight, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AdminComplaints() {
  const { complaints } = useComplaintStore();
  const router = useRouter();

  const [filter, setFilter] = useState<'all' | 'sensitive' | 'high_priority'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = complaints.filter(c => {
    const matchesSearch = c.text.toLowerCase().includes(searchQuery.toLowerCase()) || c.id.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    
    if (filter === 'sensitive') return c.is_sensitive;
    if (filter === 'high_priority') return c.verification_count > 10;
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'resolved': return { icon: <CheckCircle2 className="w-3.5 h-3.5" />, label: 'Resolved', cls: 'bg-emerald-100/80 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30' };
      case 'in_progress': return { icon: <RefreshCw className="w-3.5 h-3.5" />, label: 'In Progress', cls: 'bg-orange-100/80 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400 border border-orange-200 dark:border-orange-500/30' };
      default: return { icon: <Clock className="w-3.5 h-3.5" />, label: 'Pending', cls: 'bg-slate-100/80 text-slate-700 dark:bg-slate-500/20 dark:text-slate-400 border border-slate-200 dark:border-slate-500/30' };
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[var(--surface)]/60 backdrop-blur-xl border border-[var(--border)] p-6 rounded-3xl shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Reports Registry</h1>
            <p className="text-sm font-medium text-[var(--text-muted)]">Manage and track civic grievances</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input 
              type="text" 
              placeholder="Search ID or description..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[var(--surface-dim)] border border-[var(--border)] rounded-xl py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-[var(--text-primary)]"
            />
          </div>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
        {[
          { key: 'all' as const, label: 'All Reports', count: complaints.length },
          { key: 'sensitive' as const, label: '⚠️ Sensitive', count: complaints.filter(c => c.is_sensitive).length },
          { key: 'high_priority' as const, label: '🔥 High Priority', count: complaints.filter(c => c.verification_count > 10).length },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-300 ${
              filter === f.key
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25 scale-105'
                : 'bg-[var(--surface)]/80 border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-dim)]'
            }`}
          >
            {f.label}
            <span className={`px-2 py-0.5 rounded-full text-[11px] ${
              filter === f.key ? 'bg-white/20' : 'bg-[var(--surface-dim)]'
            }`}>
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* Complaint List Table */}
      <div className="bg-[var(--surface)]/80 backdrop-blur-xl border border-[var(--border)] rounded-3xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--surface-dim)]/50 border-b border-[var(--border)]">
                <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">ID & Date</th>
                <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Description</th>
                <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Priority</th>
                <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {filtered.map(c => {
                const badge = getStatusBadge(c.status);
                const isHigh = c.verification_count > 10;

                return (
                  <tr 
                    key={c.id} 
                    onClick={() => router.push(`/admin/complaints/${c.id}`)}
                    className="hover:bg-[var(--surface-dim)]/50 transition-colors cursor-pointer group"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-mono text-sm font-semibold text-[var(--text-primary)]">#{c.id.slice(0,8)}</div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">{new Date(c.created_at).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-[var(--text-primary)] line-clamp-2 max-w-md">{c.text}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {isHigh ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-red-100/80 text-red-700 dark:bg-red-500/20 dark:text-red-400 border border-red-200 dark:border-red-500/30">
                            <AlertTriangle className="w-3 h-3" /> High
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-yellow-100/80 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-500/30">
                            Medium
                          </span>
                        )}
                        {c.is_sensitive && (
                          <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-purple-100/80 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400 border border-purple-200 dark:border-purple-500/30">
                            ⚠️ Sensitive
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg ${badge.cls}`}>
                        {badge.icon}
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[var(--surface-dim)] group-hover:bg-blue-100 dark:group-hover:bg-blue-900/40 group-hover:text-blue-600 transition-colors">
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="py-20 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-[var(--surface-dim)] flex items-center justify-center mb-4">
                <Filter className="w-8 h-8 text-[var(--text-muted)]" />
              </div>
              <p className="text-lg font-bold text-[var(--text-primary)]">No reports found</p>
              <p className="text-sm text-[var(--text-muted)] max-w-sm mt-1">Try adjusting your search query or filters to find what you're looking for.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
