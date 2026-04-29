'use client';

import { useUiStore, dict } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { Mic, Keyboard, MapPin, ShieldAlert, AlertTriangle, HelpCircle } from 'lucide-react';
import Link from 'next/link';

export default function UserHome() {
  const { language } = useUiStore();
  const t = dict[language];
  const { user } = useAuthStore();

  const isGuest = user?.name === 'Guest Citizen';

  return (
    <div className="px-4 py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24 max-w-md mx-auto">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">
            {t.hello}, {isGuest ? t.friend : user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-[var(--text-muted)] font-medium mt-1">{t.what_to_do}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/user/help" className="w-12 h-12 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shadow-sm text-[var(--text-primary)] hover:bg-[var(--surface-dim)] transition active:scale-95">
            <HelpCircle className="w-6 h-6" />
          </Link>
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center shadow-lg">
            <ShieldAlert className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>

      {/* Primary Actions - MASSIVE BUTTONS */}
      <div className="space-y-4">
        <Link href="/user/complaint?mode=voice" className="block w-full bg-blue-600 rounded-3xl p-6 text-white shadow-xl shadow-blue-500/30 active:scale-[0.98] transition-transform relative overflow-hidden group">
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-colors"></div>
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center shrink-0 backdrop-blur-md border border-white/20">
              <Mic className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold mb-1">{t.speak_complaint}</h2>
              <p className="text-blue-100 font-medium">{t.record_voice_desc}</p>
            </div>
          </div>
        </Link>

        <Link href="/user/complaint?mode=text" className="block w-full bg-emerald-600 rounded-3xl p-6 text-white shadow-xl shadow-emerald-500/30 active:scale-[0.98] transition-transform relative overflow-hidden group">
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-colors"></div>
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center shrink-0 backdrop-blur-md border border-white/20">
              <Keyboard className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold mb-1">{t.type_complaint}</h2>
              <p className="text-emerald-100 font-medium">{t.write_issue_desc}</p>
            </div>
          </div>
        </Link>

        <Link href="/user/track" className="block w-full bg-[var(--surface)] border-2 border-[var(--border)] rounded-3xl p-6 text-[var(--text-primary)] shadow-lg active:scale-[0.98] transition-transform">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 border border-[var(--border)]">
              <MapPin className="w-10 h-10 text-slate-600 dark:text-slate-400" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold mb-1">{t.track_my_complaint}</h2>
              <p className="text-[var(--text-muted)] font-medium">{t.check_status_desc}</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Safety Notice */}
      <div className="bg-orange-50 dark:bg-orange-900/20 border-2 border-orange-200 dark:border-orange-900/50 rounded-3xl p-5 flex items-start gap-4">
        <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/50 flex items-center justify-center shrink-0 text-orange-600 dark:text-orange-400">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-orange-800 dark:text-orange-300">{t.safe_anonymous}</h3>
          <p className="text-orange-700/80 dark:text-orange-400/80 font-medium mt-1">{t.identity_hidden}</p>
        </div>
      </div>

    </div>
  );
}
