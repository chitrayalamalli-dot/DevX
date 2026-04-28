'use client';

import { useComplaintStore } from '@/store/complaintStore';
import { useUiStore, dict } from '@/store/uiStore';
import { ThumbsUp, AlertTriangle, MapPin, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';

export default function CommunityPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { complaints, voteComplaint } = useComplaintStore();
  const { language } = useUiStore();
  const t = dict[language];

  const publicComplaints = complaints.filter(c => !c.is_sensitive);

  const handleVerify = (id: string) => {
    if (!user) return;
    // Upvote translates to "verification" in this UI
    voteComplaint(id, user.id, 'up');
  };

  return (
    <div className="px-4 py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24 max-w-md mx-auto">
      
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.push('/user/home')} className="p-2 bg-[var(--surface)] border border-[var(--border)] rounded-full text-[var(--text-primary)]">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">Community Hub</h1>
      </div>

      <div className="bg-blue-600 rounded-3xl p-6 text-white shadow-xl shadow-blue-500/20 relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
        <h2 className="text-xl font-extrabold mb-2 relative z-10">Verify Issues</h2>
        <p className="text-blue-100 font-medium text-sm relative z-10 max-w-[250px]">Help authorities prioritize by confirming issues you have also seen.</p>
      </div>

      <div className="space-y-6">
        {publicComplaints.map(complaint => {
          const isHigh = complaint.verification_count > 10;
          const hasVerified = user ? complaint.upvotes.includes(user.id) : false;

          return (
            <div key={complaint.id} className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl overflow-hidden shadow-sm">
              
              {/* Header */}
              {isHigh && (
                <div className="bg-red-500 px-5 py-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-white" />
                  <span className="text-xs font-bold text-white uppercase tracking-widest">High Priority Area</span>
                </div>
              )}

              <div className="p-6 space-y-4">
                
                {/* Content */}
                <p className="text-lg font-medium text-[var(--text-primary)] leading-relaxed">
                  {complaint.text}
                </p>

                {/* Location */}
                {complaint.location && (
                  <div className="flex items-center gap-2 bg-[var(--surface-dim)] p-3 rounded-2xl">
                    <MapPin className="w-5 h-5 text-red-500" />
                    <div>
                      <p className="text-xs text-[var(--text-muted)] font-bold uppercase tracking-wider">Location</p>
                      <p className="text-sm font-bold text-[var(--text-primary)]">{complaint.location.areaName}</p>
                    </div>
                  </div>
                )}

                {/* Verification Count Banner */}
                <div className="flex items-center justify-between mt-2 px-2">
                  <span className="text-sm font-bold text-[var(--text-muted)]">Verified by <span className="text-blue-600 dark:text-blue-400 text-lg">{complaint.verification_count}</span> people</span>
                  <div className="flex -space-x-2">
                    {[...Array(Math.min(3, complaint.verification_count || 1))].map((_, i) => (
                      <div key={i} className="w-8 h-8 rounded-full bg-blue-100 border-2 border-[var(--surface)] flex items-center justify-center text-xs">👤</div>
                    ))}
                  </div>
                </div>

                {/* Action Button */}
                <button
                  onClick={() => handleVerify(complaint.id)}
                  disabled={hasVerified}
                  className={`w-full py-4 rounded-2xl font-extrabold text-lg transition-all active:scale-[0.98] flex items-center justify-center gap-3 ${
                    hasVerified
                      ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 hover:bg-blue-700'
                  }`}
                >
                  {hasVerified ? (
                    <>
                      <CheckCircle2 className="w-6 h-6" /> You confirmed this
                    </>
                  ) : (
                    <>
                      <ThumbsUp className="w-6 h-6" /> I confirm this issue
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}

        {publicComplaints.length === 0 && (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🎉</span>
            </div>
            <h3 className="text-xl font-extrabold text-[var(--text-primary)] mb-2">No active issues!</h3>
            <p className="text-[var(--text-muted)] font-medium">Your community is running smoothly.</p>
          </div>
        )}
      </div>
    </div>
  );
}
