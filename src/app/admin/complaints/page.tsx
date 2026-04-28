'use client';

import { useState } from 'react';
import { useComplaintStore, ComplaintStatus } from '@/store/complaintStore';
import { useUiStore, dict } from '@/store/uiStore';
import { Shield, Filter, ImageIcon, AlertTriangle, Clock, CheckCircle2, RefreshCw, Send, X } from 'lucide-react';
import BackButton from '@/components/BackButton';

export default function AdminComplaints() {
  const { complaints, updateStatus } = useComplaintStore();
  const { language } = useUiStore();
  const t = dict[language];

  const [filter, setFilter] = useState<'all' | 'sensitive' | 'high_priority'>('all');
  const [selected, setSelected] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState<ComplaintStatus>('in_progress');
  const [message, setMessage] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [showPanel, setShowPanel] = useState(false);

  const filtered = complaints.filter(c => {
    if (filter === 'sensitive') return c.is_sensitive;
    if (filter === 'high_priority') return c.verification_count > 10;
    return true;
  });

  const selectedComplaint = complaints.find(c => c.id === selected);

  const handleSelect = (id: string) => {
    setSelected(id);
    setShowPanel(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !message) return;
    let proofUrl: string | undefined;
    if (proofFile) proofUrl = URL.createObjectURL(proofFile);
    await updateStatus(selected, newStatus, message, proofUrl);
    setShowPanel(false);
    setMessage('');
    setProofFile(null);
    setSelected(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'resolved': return { icon: <CheckCircle2 className="w-3 h-3" />, cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' };
      case 'in_progress': return { icon: <RefreshCw className="w-3 h-3" />, cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300' };
      default: return { icon: <Clock className="w-3 h-3" />, cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' };
    }
  };

  return (
    <div className="px-4 py-6 space-y-5">
      <BackButton />
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold" style={{color:'var(--text-primary)'}}>Admin Dashboard</h1>
          <p className="text-xs" style={{color:'var(--text-muted)'}}>{filtered.length} complaints</p>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1">
        {[
          { key: 'all' as const, label: 'All', count: complaints.length },
          { key: 'sensitive' as const, label: '⚠️ Sensitive', count: complaints.filter(c => c.is_sensitive).length },
          { key: 'high_priority' as const, label: '🔥 Priority', count: complaints.filter(c => c.verification_count > 10).length },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              filter === f.key
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-[var(--text-secondary)]'
            }`}
            style={filter !== f.key ? {background:'var(--surface-card)', border:'1px solid var(--border)'} : {}}
          >
            {f.label}
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
              filter === f.key ? 'bg-white/20' : 'bg-[var(--surface-dim)]'
            }`}>
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* Complaint List */}
      <div className="space-y-3">
        {filtered.map(c => {
          const badge = getStatusBadge(c.status);
          const isHigh = c.verification_count > 10;

          return (
            <button
              key={c.id}
              onClick={() => handleSelect(c.id)}
              className={`card w-full text-left p-4 transition-all active:scale-[0.98] ${
                selected === c.id ? 'ring-2 ring-blue-500' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${badge.cls}`}>
                    {badge.icon}
                    <span className="capitalize">{c.status.replace('_', ' ')}</span>
                  </span>
                  {c.is_sensitive && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
                      Sensitive
                    </span>
                  )}
                  {isHigh && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400 flex items-center gap-0.5">
                      <AlertTriangle className="w-2.5 h-2.5" />Priority
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-mono shrink-0" style={{color:'var(--text-muted)'}}>
                  {c.id.slice(0,6)}
                </span>
              </div>

              <p className="text-sm line-clamp-2 mb-2" style={{color:'var(--text-primary)'}}>
                {c.text}
              </p>

              <div className="flex items-center justify-between">
                <span className="text-[10px]" style={{color:'var(--text-muted)'}}>
                  {new Date(c.created_at).toLocaleDateString()}
                </span>
                <span className="text-[10px] font-semibold" style={{color:'var(--text-secondary)'}}>
                  👍 {c.verification_count}
                </span>
              </div>
            </button>
          );
        })}

        {filtered.length === 0 && (
          <div className="card py-12 text-center">
            <Filter className="w-8 h-8 mx-auto mb-2" style={{color:'var(--text-muted)'}} />
            <p className="text-sm" style={{color:'var(--text-muted)'}}>No complaints match this filter.</p>
          </div>
        )}
      </div>

      {/* Slide-up Update Panel */}
      {showPanel && selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowPanel(false)} />

          {/* Panel */}
          <div className="relative w-full max-w-[var(--max-width)] rounded-t-3xl p-5 pb-8 space-y-4" style={{background:'var(--surface-card)'}}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg" style={{color:'var(--text-primary)'}}>{t.update_status}</h3>
              <button onClick={() => setShowPanel(false)} className="p-1.5 rounded-full" style={{background:'var(--surface-dim)'}}>
                <X className="w-4 h-4" style={{color:'var(--text-muted)'}} />
              </button>
            </div>

            {/* Complaint Preview */}
            <div className="p-3 rounded-xl" style={{background:'var(--surface-dim)'}}>
              <p className="text-xs mb-1" style={{color:'var(--text-muted)'}}>Complaint:</p>
              <p className="text-sm line-clamp-3" style={{color:'var(--text-primary)'}}>{selectedComplaint.text}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Status Select */}
              <div className="flex gap-2">
                {(['received', 'in_progress', 'resolved'] as ComplaintStatus[]).map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setNewStatus(s)}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-semibold capitalize transition-all ${
                      newStatus === s
                        ? s === 'resolved' ? 'bg-emerald-500 text-white' : s === 'in_progress' ? 'bg-yellow-500 text-white' : 'bg-blue-500 text-white'
                        : ''
                    }`}
                    style={newStatus !== s ? {background:'var(--surface-dim)', color:'var(--text-secondary)'} : {}}
                  >
                    {s.replace('_', ' ')}
                  </button>
                ))}
              </div>

              {/* Message */}
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type update message..."
                className="w-full p-3 rounded-xl text-sm resize-none border h-20"
                style={{background:'var(--surface-dim)', borderColor:'var(--border)', color:'var(--text-primary)'}}
                required
              />

              {/* File Upload */}
              <label className="card flex items-center gap-3 p-3 cursor-pointer active:scale-[0.98] transition">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background:'var(--surface-dim)'}}>
                  <ImageIcon className="w-5 h-5 text-blue-500" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium" style={{color:'var(--text-primary)'}}>
                    {proofFile ? proofFile.name : t.upload_proof}
                  </p>
                  <p className="text-[10px]" style={{color:'var(--text-muted)'}}>Image or video</p>
                </div>
                <input type="file" className="hidden" accept="image/*,video/*" onChange={(e) => setProofFile(e.target.files?.[0] || null)} />
              </label>

              {/* Submit */}
              <button
                type="submit"
                disabled={!message.trim()}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-500 text-white font-bold text-sm disabled:opacity-40 flex items-center justify-center gap-2 transition active:scale-[0.98]"
              >
                <Send className="w-4 h-4" />
                {t.send_update}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
