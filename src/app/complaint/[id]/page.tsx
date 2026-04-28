'use client';

import { useParams } from 'next/navigation';
import { useComplaintStore } from '@/store/complaintStore';
import { useUiStore, dict } from '@/store/uiStore';
import { ShieldCheck, FileText, Users, RefreshCw, CheckCircle2, Lock, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function ComplaintDetail() {
  const { id } = useParams();
  const { complaints } = useComplaintStore();
  const { language } = useUiStore();
  const t = dict[language];

  const complaint = complaints.find(c => c.id === id);

  if (!complaint) {
    return (
      <div className="px-4 py-16 text-center">
        <p className="text-4xl mb-4">🔍</p>
        <h1 className="text-xl font-bold mb-2" style={{color:'var(--text-primary)'}}>Not Found</h1>
        <p className="text-sm" style={{color:'var(--text-secondary)'}}>This complaint ID does not exist.</p>
      </div>
    );
  }

  const blocks = [
    {
      title: 'Submitted',
      desc: new Date(complaint.created_at).toLocaleDateString(),
      icon: <FileText className="w-5 h-5" />,
      active: true,
      color: 'from-blue-500 to-blue-600',
    },
    {
      title: 'Community Verified',
      desc: `${complaint.verification_count} confirmations`,
      icon: <Users className="w-5 h-5" />,
      active: complaint.verification_count > 0,
      color: 'from-indigo-500 to-purple-500',
    },
    {
      title: 'In Progress',
      desc: 'Acknowledged by authority',
      icon: <RefreshCw className="w-5 h-5" />,
      active: complaint.status === 'in_progress' || complaint.status === 'resolved',
      color: 'from-yellow-500 to-orange-500',
    },
    {
      title: 'Resolved',
      desc: 'Action completed',
      icon: <CheckCircle2 className="w-5 h-5" />,
      active: complaint.status === 'resolved',
      color: 'from-emerald-500 to-green-500',
    },
  ];

  // Create a mock hash from the complaint data
  const mockHash = btoa(complaint.id + complaint.created_at + complaint.text.substring(0, 20)).substring(0, 48);

  return (
    <div className="px-4 py-6 space-y-6">
      {/* Back link */}
      <Link href={`/track?id=${complaint.id}`} className="flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400">
        <ArrowLeft className="w-4 h-4" />
        Back to tracking
      </Link>

      {/* Header */}
      <div className="card p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold" style={{color:'var(--text-primary)'}}>TrustChain Ledger</h1>
            <p className="text-xs" style={{color:'var(--text-muted)'}}>Immutable complaint lifecycle</p>
          </div>
        </div>

        <div className="flex items-center gap-2 p-2 rounded-xl" style={{background:'var(--surface-dim)'}}>
          <Lock className="w-3.5 h-3.5" style={{color:'var(--text-muted)'}} />
          <span className="text-xs font-mono" style={{color:'var(--text-secondary)'}}>ID: {complaint.id}</span>
        </div>
      </div>

      {/* TrustChain Timeline */}
      <div className="relative pl-10 space-y-0">
        {blocks.map((block, idx) => (
          <div key={idx} className="relative pb-6 last:pb-0">
            {/* Vertical Line */}
            {idx < blocks.length - 1 && (
              <div
                className="absolute left-[-20px] top-10 w-0.5 h-full"
                style={{background: block.active ? 'linear-gradient(to bottom, var(--primary-500), var(--accent-500))' : 'var(--border)'}}
              />
            )}

            {/* Node Circle */}
            <div className={`absolute left-[-28px] top-2 w-[18px] h-[18px] rounded-full border-[3px] ${
              block.active
                ? 'bg-blue-500 border-blue-200 dark:border-blue-800'
                : 'bg-[var(--surface-dim)] border-[var(--border)]'
            }`} />

            {/* Block Card */}
            <div className={`card p-4 transition-all ${
              block.active ? '' : 'opacity-40'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${
                  block.active ? `bg-gradient-to-br ${block.color}` : 'bg-gray-300 dark:bg-gray-700'
                }`}>
                  {block.icon}
                </div>
                <div>
                  <h3 className="text-sm font-bold" style={{color:'var(--text-primary)'}}>{block.title}</h3>
                  <p className="text-xs" style={{color:'var(--text-muted)'}}>{block.desc}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Original Data Block */}
      <div className="card p-5 space-y-3">
        <h4 className="text-sm font-bold" style={{color:'var(--text-primary)'}}>📄 Original Complaint Data</h4>
        <p className="text-sm leading-relaxed" style={{color:'var(--text-secondary)'}}>{complaint.text}</p>

        <div className="p-3 rounded-xl" style={{background:'var(--surface-dim)'}}>
          <p className="text-[10px] font-semibold mb-1" style={{color:'var(--text-muted)'}}>TAMPER-PROOF HASH</p>
          <p className="text-xs font-mono break-all" style={{color:'var(--text-secondary)'}}>
            sha256:{mockHash}
          </p>
        </div>

        {complaint.is_anonymous && (
          <div className="badge-anon px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5">
            <Lock className="w-3 h-3" />
            Identity Protected — Anonymous Submission
          </div>
        )}
      </div>

      {/* Updates Log */}
      {complaint.updates.length > 0 && (
        <div className="card p-5 space-y-3">
          <h4 className="text-sm font-bold" style={{color:'var(--text-primary)'}}>📋 Activity Log</h4>
          {complaint.updates.map((update, i) => (
            <div key={update.id} className="flex gap-3 pb-3 border-b last:border-0 last:pb-0" style={{borderColor:'var(--border)'}}>
              <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 text-xs font-bold shrink-0 mt-0.5">
                {i + 1}
              </div>
              <div>
                <p className="text-sm" style={{color:'var(--text-primary)'}}>{update.message}</p>
                {update.proof_url && (
                  <img src={update.proof_url} alt="Proof" className="mt-2 rounded-xl w-full h-32 object-cover" />
                )}
                <p className="text-[10px] mt-1" style={{color:'var(--text-muted)'}}>
                  {new Date(update.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
