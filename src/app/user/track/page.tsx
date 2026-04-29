'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useComplaintStore, Complaint } from '@/store/complaintStore';
import { useUiStore, dict } from '@/store/uiStore';
import { Search, CheckCircle2, RefreshCw, FileText, ArrowLeft, MapPin, Shield, MessageSquare, ImageIcon, Clock } from 'lucide-react';

export default function TrackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialId = searchParams.get('id') || '';

  const [searchId, setSearchId] = useState(initialId);
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [error, setError] = useState('');

  const { complaints } = useComplaintStore();
  const { language } = useUiStore();
  const t = dict[language];

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchId.trim()) return;
    const found = complaints.find(c => c.id === searchId.trim());
    if (found) { setComplaint(found); setError(''); }
    else { setComplaint(null); setError('We could not find a report with that ID. Please check and try again.'); }
  };

  useEffect(() => { if (initialId) handleSearch(); }, [initialId, complaints]);

  const statusSteps = [
    { key: 'received', label: t.status_received, icon: <FileText className="w-5 h-5" />, color: 'bg-blue-500' },
    { key: 'in_progress', label: t.status_in_progress, icon: <RefreshCw className="w-5 h-5" />, color: 'bg-orange-500' },
    { key: 'resolved', label: t.status_resolved, icon: <CheckCircle2 className="w-5 h-5" />, color: 'bg-emerald-500' },
  ];

  const currentStepIndex = complaint
    ? statusSteps.findIndex(s => s.key === complaint.status)
    : -1;
  const progressPercent = complaint
    ? ((currentStepIndex) / (statusSteps.length - 1)) * 100
    : 0;

  return (
    <div className="px-4 py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24 max-w-md mx-auto">
      
      <div className="flex items-center gap-3">
        <button onClick={() => router.push('/user/home')} className="p-2 bg-[var(--surface)] border border-[var(--border)] rounded-full text-[var(--text-primary)]">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">{t.track}</h1>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            placeholder={t.track_placeholder || 'Enter Tracking ID...'}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-2xl py-4 pl-12 pr-4 text-base font-bold focus:ring-2 focus:ring-blue-500 outline-none text-[var(--text-primary)] uppercase"
          />
        </div>
        <button type="submit" className="px-6 rounded-2xl bg-blue-600 text-white font-bold active:scale-95 transition-transform shadow-lg shadow-blue-500/30">
          {t.track_button || 'Track'}
        </button>
      </form>
      
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-2xl border border-red-100 dark:border-red-900/50 text-sm font-bold text-center">
          {error}
        </div>
      )}

      {complaint && (
        <div className="space-y-6 animate-in fade-in zoom-in duration-500">
          
          {/* Progress Bar UI */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-[var(--text-muted)] uppercase tracking-wider mb-6 text-center">Current Status</h3>
            
            <div className="relative max-w-xs mx-auto mb-8">
              <div className="absolute top-1/2 left-0 w-full h-2 -translate-y-1/2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 transition-all duration-1000 ease-out" style={{ width: `${progressPercent}%` }}></div>
              </div>
              <div className="relative flex justify-between">
                {statusSteps.map((step, i) => (
                  <div key={step.key} className="flex flex-col items-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white border-4 border-[var(--surface)] shadow-sm transition-colors duration-500 z-10 ${
                      i <= currentStepIndex ? step.color : 'bg-gray-200 dark:bg-gray-800 !text-gray-400'
                    }`}>
                      {step.icon}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="text-center">
              <h2 className="text-xl font-extrabold text-[var(--text-primary)] mb-1">
                {statusSteps[currentStepIndex > -1 ? currentStepIndex : 0].label}
              </h2>
              <p className="text-sm text-[var(--text-muted)] font-medium">
                {currentStepIndex === 0 && 'We have received your report. Admin review pending.'}
                {currentStepIndex === 1 && 'Authorities are currently working on this issue.'}
                {currentStepIndex === 2 && 'This issue has been successfully resolved.'}
              </p>
            </div>
          </div>

          {/* Verification Badge */}
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-3xl p-5 text-white flex items-center justify-between shadow-xl shadow-blue-500/20">
            <div>
              <p className="text-blue-100 font-bold text-sm mb-1">Community Trust</p>
              <h3 className="text-2xl font-extrabold">{complaint.verification_count} <span className="text-base font-medium opacity-80">Verifications</span></h3>
            </div>
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm border border-white/20">
              <span className="text-2xl">👍</span>
            </div>
          </div>

          {/* Admin Updates Log */}
          <div>
            <h3 className="text-sm font-bold text-[var(--text-muted)] uppercase tracking-wider mb-4 ml-2">Official Updates</h3>
            <div className="space-y-4">
              {complaint.updates && complaint.updates.length > 0 ? (
                [...complaint.updates].reverse().map((update, i) => (
                  <div key={i} className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-5 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 shrink-0">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-extrabold text-[var(--text-primary)]">Admin Response</p>
                        <p className="text-[10px] text-[var(--text-muted)] font-mono">{new Date(update.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <p className="text-[var(--text-secondary)] bg-[var(--surface-dim)] p-4 rounded-2xl">{update.message}</p>
                    {update.proof_url && (
                      <div className="mt-3 flex items-center gap-2 p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 font-bold text-sm">
                        <ImageIcon className="w-5 h-5" /> Official Proof Attached
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 text-center text-[var(--text-muted)]">
                  <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="font-bold">No updates yet</p>
                  <p className="text-sm">We will notify you when admin responds.</p>
                </div>
              )}
            </div>
          </div>

          {/* Issue Details Card */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface-dim)]">
              <span className="font-bold text-[var(--text-primary)]">Report Details</span>
              <span className="text-xs font-mono text-[var(--text-muted)]">#{complaint.id.slice(0,8)}</span>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-[var(--text-primary)] font-medium leading-relaxed">{complaint.text}</p>
              {complaint.location && (
                <div className="flex items-start gap-3 bg-[var(--surface-dim)] p-3 rounded-2xl">
                  <MapPin className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[var(--text-muted)] font-bold uppercase tracking-wider mb-0.5">Location</p>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{complaint.location.areaName}</p>
                    <div className="flex items-center gap-1 mt-1">
                      {complaint.location.verified && <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full">GPS Verified</span>}
                      {complaint.location.hideExact && <span className="text-[10px] font-bold text-blue-600 bg-blue-100 dark:bg-blue-900/30 px-2 py-0.5 rounded-full flex items-center gap-1"><Shield className="w-3 h-3"/> Hidden</span>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
