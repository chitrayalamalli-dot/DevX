'use client';

import { useComplaintStore } from '@/store/complaintStore';
import { useUiStore, dict } from '@/store/uiStore';
import { ThumbsUp, ThumbsDown, AlertTriangle, TrendingUp, MapPin } from 'lucide-react';
import { useState } from 'react';
import BackButton from '@/components/BackButton';

import { useAuthStore } from '@/store/authStore';

export default function CommunityPage() {
  const { user } = useAuthStore();
  const { complaints, voteComplaint } = useComplaintStore();
  const { language } = useUiStore();
  const t = dict[language];
  const [view, setView] = useState<'list' | 'map'>('list');

  const publicComplaints = complaints.filter(c => !c.is_sensitive);

  const handleVote = (id: string, type: 'up' | 'down') => {
    if (!user) return;
    voteComplaint(id, user.id, type);
  };

  const getTrustScore = (count: number) => {
    if (count > 15) return { label: 'Very High', color: 'text-emerald-600', bg: 'bg-emerald-100 dark:bg-emerald-900/30' };
    if (count > 10) return { label: 'High', color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30' };
    if (count > 0) return { label: 'Medium', color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-900/30' };
    return { label: 'Low', color: 'text-gray-500', bg: 'bg-gray-100 dark:bg-gray-800' };
  };

  return (
    <div className="px-4 py-6 space-y-5">
      <BackButton />
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold" style={{color:'var(--text-primary)'}}>{t.community}</h1>
        <div className="flex gap-1 p-0.5 rounded-xl" style={{background:'var(--surface-dim)'}}>
          <button onClick={() => setView('list')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${view === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''}`} style={{color:'var(--text-secondary)'}}>List</button>
          <button onClick={() => setView('map')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${view === 'map' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''}`} style={{color:'var(--text-secondary)'}}>Map</button>
        </div>
      </div>

      {view === 'map' ? (
        /* Mock Map View */
        <div className="card h-64 flex items-center justify-center" style={{background: 'linear-gradient(135deg, #dbeafe, #d1fae5)'}}>
          <div className="text-center">
            <MapPin className="w-10 h-10 text-blue-500 mx-auto mb-2" />
            <p className="text-sm font-medium" style={{color:'var(--text-secondary)'}}>Map view coming soon</p>
            <p className="text-xs" style={{color:'var(--text-muted)'}}>Showing {publicComplaints.length} issues nearby</p>
          </div>
        </div>
      ) : null}

      <div className="space-y-4">
        {publicComplaints.map(complaint => {
          const trust = getTrustScore(complaint.verification_count);
          const isHigh = complaint.verification_count > 10;
          const hasUpvoted = user ? complaint.upvotes.includes(user.id) : false;
          const hasDownvoted = user ? complaint.downvotes.includes(user.id) : false;

          return (
            <div key={complaint.id} className="card overflow-hidden">
              {/* Priority Banner */}
              {isHigh && (
                <div className="bg-gradient-to-r from-red-500 to-orange-500 px-4 py-1.5 flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-white" />
                  <span className="text-[11px] font-bold text-white">{t.high_priority}</span>
                </div>
              )}

              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[15px] leading-relaxed flex-1" style={{color:'var(--text-primary)'}}>
                    {complaint.text}
                  </p>
                </div>

                {/* Location */}
                {complaint.location && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-red-400" />
                    <span className="text-xs" style={{color:'var(--text-muted)'}}>
                      {complaint.location.areaName}
                    </span>
                    {complaint.location.verified && (
                      <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-1 py-0.5 rounded">Verified</span>
                    )}
                  </div>
                )}

                {/* Trust Score */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className={`w-4 h-4 ${trust.color}`} />
                    <span className="text-xs font-semibold" style={{color:'var(--text-secondary)'}}>
                      {t.trust_score}: <span className={trust.color}>{trust.label}</span>
                    </span>
                  </div>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${trust.bg} ${trust.color}`}>
                    {complaint.verification_count}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => handleVote(complaint.id, 'up')}
                    className={`flex-1 py-2.5 rounded-2xl font-semibold text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${
                      hasUpvoted
                        ? 'bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400'
                        : 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40'
                    }`}
                  >
                    <ThumbsUp className="w-4 h-4" />
                    Upvote ({complaint.upvotes.length})
                  </button>

                  <button
                    onClick={() => handleVote(complaint.id, 'down')}
                    className={`flex-1 py-2.5 rounded-2xl font-semibold text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${
                      hasDownvoted
                        ? 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    <ThumbsDown className="w-4 h-4" />
                    Downvote ({complaint.downvotes.length})
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {publicComplaints.length === 0 && (
          <div className="card py-16 text-center">
            <p className="text-4xl mb-3">🎉</p>
            <p className="text-sm" style={{color:'var(--text-secondary)'}}>{t.no_complaints}</p>
          </div>
        )}
      </div>
    </div>
  );
}
