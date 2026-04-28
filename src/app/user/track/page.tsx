'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useComplaintStore, Complaint } from '@/store/complaintStore';
import { useUiStore, dict } from '@/store/uiStore';
import { Search, CheckCircle2, RefreshCw, CheckCheck, FileText, ArrowRight, MapPin, Shield } from 'lucide-react';
import Link from 'next/link';
import BackButton from '@/components/BackButton';

function TrackContent() {
  const searchParams = useSearchParams();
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
    else { setComplaint(null); setError('Complaint not found.'); }
  };

  useEffect(() => { if (initialId) handleSearch(); }, [initialId, complaints]);

  const statusSteps = [
    { key: 'received', label: t.status_received, icon: <FileText className="w-4 h-4" />, color: 'blue' },
    { key: 'in_progress', label: t.status_in_progress, icon: <RefreshCw className="w-4 h-4" />, color: 'yellow' },
    { key: 'resolved', label: t.status_resolved, icon: <CheckCircle2 className="w-4 h-4" />, color: 'green' },
  ];

  const currentStepIndex = complaint
    ? statusSteps.findIndex(s => s.key === complaint.status)
    : -1;
  const progressPercent = complaint
    ? ((currentStepIndex + 1) / statusSteps.length) * 100
    : 0;

  return (
    <div className="px-4 py-6 space-y-6">
      <BackButton />
      <h1 className="text-xl font-bold" style={{color:'var(--text-primary)'}}>{t.track_my_complaint}</h1>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          placeholder={t.track_placeholder}
          className="flex-1 px-4 py-3 rounded-2xl text-sm border"
          style={{background:'var(--surface-card)', borderColor:'var(--border)', color:'var(--text-primary)'}}
        />
        <button type="submit" className="px-4 py-3 rounded-2xl bg-blue-600 text-white">
          <Search className="w-5 h-5" />
        </button>
      </form>
      {error && <p className="text-red-500 text-sm">{error}</p>}

      {complaint && (
        <div className="space-y-4">
          {/* Progress Bar */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono px-2 py-1 rounded-lg" style={{background:'var(--surface-dim)', color:'var(--text-muted)'}}>
                ID: {complaint.id}
              </span>
              <span className={`text-xs font-bold px-3 py-1 rounded-full capitalize ${
                complaint.status === 'resolved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' :
                complaint.status === 'in_progress' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300' :
                'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
              }`}>
                {complaint.status.replace('_', ' ')}
              </span>
            </div>

            {/* Visual Progress */}
            <div className="progress-track mb-4">
              <div className="progress-fill" style={{width: `${progressPercent}%`}} />
            </div>

            <div className="flex items-center justify-between">
              {statusSteps.map((step, i) => (
                <div key={step.key} className="flex flex-col items-center gap-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white ${
                    i <= currentStepIndex
                      ? step.color === 'green' ? 'bg-emerald-500' : step.color === 'yellow' ? 'bg-yellow-500' : 'bg-blue-500'
                      : 'bg-gray-200 dark:bg-gray-700 !text-gray-400'
                  }`}>
                    {step.icon}
                  </div>
                  <span className="text-[10px] font-medium" style={{color: i <= currentStepIndex ? 'var(--text-primary)' : 'var(--text-muted)'}}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Location Card */}
          {complaint.location && (
            <div className="card overflow-hidden">
              <div className="h-24 relative" style={{background: 'linear-gradient(135deg, #dbeafe, #d1fae5)'}}>
                <div className="absolute inset-0 flex items-center justify-center">
                  <MapPin className="w-8 h-8 text-red-500" />
                </div>
                <div className="absolute inset-0 opacity-10">
                  {[...Array(4)].map((_, i) => (
                    <div key={`h${i}`} className="absolute w-full border-t border-gray-500" style={{top: `${(i+1)*25}%`}} />
                  ))}
                  {[...Array(4)].map((_, i) => (
                    <div key={`v${i}`} className="absolute h-full border-l border-gray-500" style={{left: `${(i+1)*25}%`}} />
                  ))}
                </div>
              </div>
              <div className="p-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-400 shrink-0" />
                <span className="text-sm font-medium flex-1" style={{color:'var(--text-primary)'}}>
                  {complaint.location.areaName}
                </span>
                <div className="flex items-center gap-1">
                  {complaint.location.verified && (
                    <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-1.5 py-0.5 rounded">GPS ✓</span>
                  )}
                  {complaint.location.hideExact && (
                    <Shield className="w-3 h-3 text-blue-500" />
                  )}
                </div>
              </div>
              <p className="px-3 pb-2 text-[10px]" style={{color:'var(--text-muted)'}}>Issue reported in this area</p>
            </div>
          )}

          {/* Chat-style Updates */}
          <div className="card overflow-hidden">
            <div className="px-4 py-3 border-b flex items-center gap-3" style={{borderColor:'var(--border)'}}>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center">
                <CheckCheck className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold" style={{color:'var(--text-primary)'}}>Voice2Justice Support</p>
                <p className="text-[10px]" style={{color:'var(--text-muted)'}}>Automated Updates</p>
              </div>
            </div>

            <div className="p-4 space-y-3" style={{background: 'var(--surface-dim)'}}>
              {/* Original Complaint (right) */}
              <div className="flex justify-end">
                <div className="bg-blue-500 text-white p-3 rounded-2xl rounded-tr-sm max-w-[80%]">
                  <p className="text-sm">{complaint.text}</p>
                  <p className="text-[10px] text-blue-200 text-right mt-1">
                    {new Date(complaint.created_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                  </p>
                </div>
              </div>

              {/* Updates (left) */}
              {complaint.updates.map(update => (
                <div key={update.id} className="flex justify-start">
                  <div className="card p-3 rounded-2xl rounded-tl-sm max-w-[80%]">
                    <p className="text-sm" style={{color:'var(--text-primary)'}}>{update.message}</p>
                    {update.proof_url && (
                      <img src={update.proof_url} alt="Proof" className="mt-2 rounded-xl w-full h-32 object-cover" />
                    )}
                    <p className="text-[10px] text-right mt-1" style={{color:'var(--text-muted)'}}>
                      {new Date(update.created_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* TrustChain Link */}
          <Link
            href={`/complaint/${complaint.id}`}
            className="card px-4 py-3 flex items-center justify-between active:scale-[0.98] transition"
          >
            <span className="text-sm font-semibold" style={{color:'var(--text-primary)'}}>{t.view_trustchain}</span>
            <ArrowRight className="w-4 h-4" style={{color:'var(--text-muted)'}} />
          </Link>
        </div>
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="px-4 py-8"><div className="skeleton w-full h-12 mb-4" /><div className="skeleton w-full h-48" /></div>}>
      <TrackContent />
    </Suspense>
  );
}
