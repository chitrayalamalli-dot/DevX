'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useComplaintStore, ComplaintStatus } from '@/store/complaintStore';
import { ArrowLeft, Shield, CheckCircle2, Clock, Activity, AlertTriangle, MessageSquare, ImageIcon, Send, Sparkles, User, FileText, Share2, Printer } from 'lucide-react';

export default function AdminComplaintDetail() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { complaints, updateStatus } = useComplaintStore();
  const complaint = complaints.find(c => c.id === id);

  const [newStatus, setNewStatus] = useState<ComplaintStatus>(complaint?.status || 'in_progress');
  const [message, setMessage] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [isHighPriority, setIsHighPriority] = useState(complaint ? complaint.verification_count > 10 : false);
  const [isSensitive, setIsSensitive] = useState(complaint?.is_sensitive || false);
  const [showToast, setShowToast] = useState(false);

  if (!complaint) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-in fade-in">
        <AlertTriangle className="w-12 h-12 text-[var(--text-muted)] mb-4" />
        <h2 className="text-xl font-bold text-[var(--text-primary)]">Report Not Found</h2>
        <p className="text-[var(--text-muted)] mt-2 mb-6 text-center max-w-sm">The grievance report you are looking for does not exist or has been removed.</p>
        <button onClick={() => router.push('/admin/complaints')} className="px-6 py-2.5 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-700 transition">
          Return to Registry
        </button>
      </div>
    );
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    
    let proofUrl: string | undefined;
    if (proofFile) proofUrl = URL.createObjectURL(proofFile);
    
    await updateStatus(id, newStatus, message, proofUrl);
    
    // Show toast
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
    
    setMessage('');
    setProofFile(null);
  };

  const getStatusUI = (status: string) => {
    switch (status) {
      case 'resolved': return { icon: <CheckCircle2 className="w-5 h-5" />, label: 'Resolved', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' };
      case 'in_progress': return { icon: <Activity className="w-5 h-5" />, label: 'In Progress', cls: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' };
      default: return { icon: <Clock className="w-5 h-5" />, label: 'Pending Review', cls: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400' };
    }
  };

  const statusUI = getStatusUI(complaint.status);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* Toast */}
      {showToast && (
        <div className="fixed top-20 right-8 z-50 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-in slide-in-from-top-4 fade-in">
          <CheckCircle2 className="w-5 h-5" />
          <p className="text-sm font-bold">Status Updated Successfully</p>
        </div>
      )}

      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <button onClick={() => router.push('/admin/complaints')} className="flex items-center gap-2 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Complaints
        </button>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg bg-[var(--surface-dim)] text-[var(--text-secondary)] hover:text-blue-600 transition-colors tooltip-trigger relative group">
            <Share2 className="w-4 h-4" />
          </button>
          <button className="p-2 rounded-lg bg-[var(--surface-dim)] text-[var(--text-secondary)] hover:text-blue-600 transition-colors">
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN: Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Info Card */}
          <div className="bg-[var(--surface)]/80 backdrop-blur-xl border border-[var(--border)] rounded-3xl p-6 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <p className="text-sm font-mono text-[var(--text-muted)] mb-1">Report ID: #{complaint.id.split('-')[0]}</p>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold ${statusUI.cls}`}>
                    {statusUI.icon} {statusUI.label}
                  </span>
                  {isHighPriority && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                      🔥 High Priority
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-[var(--text-muted)]">Submitted On</p>
                <p className="font-semibold text-[var(--text-primary)]">{new Date(complaint.created_at).toLocaleString()}</p>
              </div>
            </div>

            <div className="bg-[var(--surface-dim)] rounded-2xl p-5 mb-6">
              <p className="text-[var(--text-primary)] leading-relaxed text-lg font-medium">{complaint.text}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-[var(--text-muted)]">Reporter</p>
                  <p className="text-sm font-bold text-[var(--text-primary)]">{complaint.anonymous ? 'Anonymous Citizen' : 'Registered User'}</p>
                </div>
              </div>
              {complaint.location && (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 shrink-0">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">Location</p>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{complaint.location.areaName}</p>
                    {complaint.location.hideExact && <p className="text-[10px] text-[var(--text-muted)]">Approximate only</p>}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* AI Summary Card */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-900/20 border border-indigo-100 dark:border-indigo-800/30 rounded-3xl p-6 shadow-sm relative overflow-hidden group">
            <Sparkles className="absolute -right-4 -bottom-4 w-32 h-32 text-indigo-500/10 group-hover:text-indigo-500/20 transition-colors duration-500 transform group-hover:scale-110" />
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-bold text-indigo-900 dark:text-indigo-300">AI Context Summary</h3>
            </div>
            <p className="text-sm text-indigo-800 dark:text-indigo-200/80 leading-relaxed relative z-10">
              This report describes a recurring infrastructure issue impacting local mobility. Similar reports have been filed in this area over the past 30 days. NLP analysis detects high urgency and frustration regarding delayed maintenance.
            </p>
          </div>

          {/* Media / Proof */}
          {complaint.media && complaint.media.length > 0 && (
            <div className="bg-[var(--surface)]/80 backdrop-blur-xl border border-[var(--border)] rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-[var(--text-muted)]" /> Attached Media
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {complaint.media.map((url, i) => (
                  <div key={i} className="aspect-square bg-[var(--surface-dim)] rounded-xl border border-[var(--border)] overflow-hidden">
                    {url.includes('video') ? (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[var(--text-muted)] p-2 text-center bg-slate-100 dark:bg-slate-800">
                        <FileText className="w-6 h-6 mb-1" />
                        <span className="text-xs">Video file</span>
                      </div>
                    ) : (
                      <img src={url} alt="Proof" className="w-full h-full object-cover" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Actions & Timeline */}
        <div className="space-y-6">
          
          {/* Trust Score Card */}
          <div className="bg-[var(--surface)]/80 backdrop-blur-xl border border-[var(--border)] rounded-3xl p-6 shadow-sm text-center">
            <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider mb-4">Community Trust Score</h3>
            <div className="relative inline-flex items-center justify-center w-32 h-32 rounded-full border-8 border-[var(--surface-dim)] mb-2">
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 36 36">
                <path
                  className="text-blue-500"
                  strokeDasharray={`${Math.min(100, (complaint.verification_count / 15) * 100)}, 100`}
                  stroke="currentColor" strokeWidth="3" fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="text-center">
                <span className="text-3xl font-bold text-[var(--text-primary)]">{complaint.verification_count}</span>
                <p className="text-[10px] text-[var(--text-muted)]">Verifications</p>
              </div>
            </div>
            <p className="text-xs text-[var(--text-muted)] px-4">
              {complaint.verification_count > 10 ? 'High confidence based on community consensus.' : 'Requires further investigation.'}
            </p>
          </div>

          {/* Admin Actions Panel */}
          <div className="bg-[var(--surface)]/80 backdrop-blur-xl border border-[var(--border)] rounded-3xl p-6 shadow-sm">
            <h3 className="font-bold text-[var(--text-primary)] mb-5">Admin Actions</h3>
            
            <form onSubmit={handleUpdate} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] mb-2">Update Status</label>
                <div className="relative">
                  <select 
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as ComplaintStatus)}
                    className="w-full appearance-none bg-[var(--surface-dim)] border border-[var(--border)] rounded-xl px-4 py-3 text-sm font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    <option value="received">Pending Review</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] mb-2">Internal Notes / Response</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type an official response..."
                  className="w-full bg-[var(--surface-dim)] border border-[var(--border)] rounded-xl px-4 py-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500/50 h-24 resize-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] mb-2">Resolution Proof (Optional)</label>
                <label className="flex items-center gap-3 p-3 rounded-xl border-2 border-dashed border-[var(--border)] hover:bg-[var(--surface-dim)] transition-colors cursor-pointer group">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{proofFile ? proofFile.name : 'Upload Document'}</p>
                    <p className="text-[10px] text-[var(--text-muted)]">PNG, JPG, PDF up to 10MB</p>
                  </div>
                  <input type="file" className="hidden" accept="image/*,application/pdf" onChange={(e) => setProofFile(e.target.files?.[0] || null)} />
                </label>
              </div>

              <div className="flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setIsHighPriority(!isHighPriority)}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${isHighPriority ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'bg-[var(--surface-dim)] text-[var(--text-secondary)] hover:bg-[var(--surface-card)]'}`}
                >
                  🔥 Priority
                </button>
                <button 
                  type="button" 
                  onClick={() => setIsSensitive(!isSensitive)}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${isSensitive ? 'bg-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]' : 'bg-[var(--surface-dim)] text-[var(--text-secondary)] hover:bg-[var(--surface-card)]'}`}
                >
                  ⚠️ Sensitive
                </button>
              </div>

              <button
                type="submit"
                disabled={!message.trim()}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm shadow-lg shadow-blue-500/25 disabled:opacity-50 disabled:shadow-none hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> Save Official Update
              </button>
            </form>
          </div>

          {/* Activity Log (Timeline) */}
          <div className="bg-[var(--surface)]/80 backdrop-blur-xl border border-[var(--border)] rounded-3xl p-6 shadow-sm">
            <h3 className="font-bold text-[var(--text-primary)] mb-5">Activity Log</h3>
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-[var(--border)] before:to-transparent">
              
              {complaint.updates && complaint.updates.length > 0 ? (
                // Map real updates
                [...complaint.updates].reverse().map((update, i) => (
                  <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-[var(--surface)] bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm relative z-10">
                      {update.status === 'resolved' ? <CheckCircle2 className="w-4 h-4" /> : update.status === 'in_progress' ? <Activity className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-[var(--surface-dim)] p-4 rounded-xl border border-[var(--border)] shadow-sm">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs text-[var(--text-primary)] capitalize">{update.status.replace('_', ' ')}</span>
                        <span className="text-[10px] text-[var(--text-muted)] font-mono">{new Date(update.timestamp).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-[var(--text-secondary)]">{update.message}</p>
                      {update.proof_url && (
                        <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 rounded bg-blue-100/50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-[10px] font-bold">
                          <ImageIcon className="w-3 h-3" /> Proof Attached
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                // Dummy Initial State
                <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-[var(--surface)] bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm relative z-10">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-[var(--surface-dim)] p-4 rounded-xl border border-[var(--border)] shadow-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-[var(--text-primary)]">Report Submitted</span>
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">{new Date(complaint.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">Citizen submitted the grievance report to the system.</p>
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
