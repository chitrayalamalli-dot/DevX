'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUiStore, dict } from '@/store/uiStore';
import { 
  ArrowLeft, PlayCircle, Mic, MapPin, 
  ShieldCheck, ThumbsUp, HelpCircle, 
  Phone, MessageSquare, ChevronDown, 
  Globe
} from 'lucide-react';

export default function HelpScreen() {
  const router = useRouter();
  const { language, setLanguage } = useUiStore();
  const t = dict[language];
  const [openSection, setOpenSection] = useState<string | null>('report');

  const toggleSection = (id: string) => {
    setOpenSection(openSection === id ? null : id);
  };

  const sections = [
    {
      id: 'report',
      icon: <Mic className="w-5 h-5 text-blue-500" />,
      title: t.how_report || 'How to Report a Complaint',
      content: (
        <ul className="space-y-3 mt-3 text-[var(--text-secondary)] font-medium text-sm">
          <li className="flex items-start gap-2"><span>1️⃣</span> {t.tap_mic || 'Tap the mic button 🎤'}</li>
          <li className="flex items-start gap-2"><span>2️⃣</span> {t.speak_problem || 'Speak your problem'}</li>
          <li className="flex items-start gap-2"><span>3️⃣</span> {t.add_location || 'Add location 📍'}</li>
          <li className="flex items-start gap-2"><span>4️⃣</span> {t.choose_privacy || 'Choose privacy (show/hide name)'}</li>
          <li className="flex items-start gap-2"><span>5️⃣</span> {t.tap_submit || 'Tap Submit ✅'}</li>
        </ul>
      )
    },
    {
      id: 'track',
      icon: <MapPin className="w-5 h-5 text-emerald-500" />,
      title: t.how_track || 'How to Track Complaint',
      content: (
        <div className="space-y-3 mt-3 text-[var(--text-secondary)] font-medium text-sm">
          <p>1️⃣ {t.go_track || 'Go to Track section'}</p>
          <p>2️⃣ {t.select_complaint || 'Select your complaint'}</p>
          <p>3️⃣ {t.view_status || 'View status:'}</p>
          <div className="pl-6 space-y-1 mt-2">
            <p className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-500"></span> {t.status_received}</p>
            <p className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-orange-500"></span> {t.status_in_progress}</p>
            <p className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> {t.status_resolved}</p>
          </div>
        </div>
      )
    },
    {
      id: 'privacy',
      icon: <ShieldCheck className="w-5 h-5 text-indigo-500" />,
      title: t.privacy_safety || 'Privacy & Safety',
      content: (
        <div className="space-y-3 mt-3 text-[var(--text-secondary)] font-medium text-sm">
          <p className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">✔ {t.can_stay_anon || 'You can stay anonymous'}</p>
          <p className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">✔ {t.can_hide_loc || 'You can hide exact location'}</p>
          <p className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">✔ {t.data_safe || 'Your data is safe'}</p>
          <div className="mt-4 p-3 bg-[var(--surface-dim)] rounded-xl space-y-2">
            <p className="font-bold flex items-center gap-2">🔒 {t.submit_anon || 'Anonymous User'}</p>
            <p className="font-bold flex items-center gap-2">📍 {t.approx_loc || 'Approximate Location'}</p>
          </div>
        </div>
      )
    },
    {
      id: 'community',
      icon: <ThumbsUp className="w-5 h-5 text-orange-500" />,
      title: t.community_feature || 'Community Feature',
      content: (
        <div className="space-y-3 mt-3 text-[var(--text-secondary)] font-medium text-sm">
          <p>✔ {t.confirm_issue || 'Confirm issue 👍'}</p>
          <p>✔ {t.reject_issue || 'Reject issue 👎'}</p>
          <p>✔ {t.inc_trust || 'Helps increase trust score'}</p>
        </div>
      )
    },
    {
      id: 'location',
      icon: <MapPin className="w-5 h-5 text-red-500" />,
      title: t.location_issues || 'Location Issues',
      content: (
        <div className="space-y-3 mt-3 text-[var(--text-secondary)] font-medium text-sm">
          <p className="font-bold text-[var(--text-primary)]">{t.if_wrong || 'If location is wrong:'}</p>
          <p className="flex items-center gap-2">🔄 {t.retry_det || 'Retry detection'}</p>
          <p className="flex items-center gap-2">🗺️ {t.select_map || 'Select on map'}</p>
          <p className="flex items-center gap-2">⌨️ {t.enter_manually || 'Enter manually'}</p>
          <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-xl font-bold">
            💡 {t.tip_gps || 'Tip: Turn on GPS for better accuracy'}
          </div>
        </div>
      )
    },
    {
      id: 'faq',
      icon: <HelpCircle className="w-5 h-5 text-purple-500" />,
      title: t.common_probs || 'Common Problems',
      content: (
        <div className="space-y-4 mt-3 text-[var(--text-secondary)] font-medium text-sm">
          <div>
            <p className="font-bold text-[var(--text-primary)] mb-1">❓ {t.mic_not_working || 'Mic not working'}</p>
            <p className="flex items-start gap-2 text-emerald-600 dark:text-emerald-400">→ {t.allow_mic || 'Allow microphone permission'}</p>
          </div>
          <div>
            <p className="font-bold text-[var(--text-primary)] mb-1">❓ {t.loc_not_correct || 'Location not correct'}</p>
            <p className="flex items-start gap-2 text-emerald-600 dark:text-emerald-400">→ {t.retry_manual || 'Retry or select manually'}</p>
          </div>
          <div>
            <p className="font-bold text-[var(--text-primary)] mb-1">❓ {t.comp_not_updating || 'Complaint not updating'}</p>
            <p className="flex items-start gap-2 text-emerald-600 dark:text-emerald-400">→ {t.check_internet || 'Check internet connection'}</p>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-[var(--background)] pb-24 relative">
      {/* 1. Top Header */}
      <div className="sticky top-0 z-50 bg-[var(--background)]/80 backdrop-blur-xl border-b border-[var(--border)] px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/user/home')} className="p-2 bg-[var(--surface)] border border-[var(--border)] rounded-full text-[var(--text-primary)] active:scale-95 transition-transform">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-extrabold text-[var(--text-primary)]">{t.help_label || 'Help & Support'}</h1>
        </div>
        <div className="flex items-center bg-[var(--surface)] border border-[var(--border)] rounded-full px-2 py-1">
          <Globe className="w-4 h-4 text-blue-500 mr-2" />
          <select 
            value={language} 
            onChange={(e: any) => setLanguage(e.target.value)}
            className="bg-transparent text-xs font-bold outline-none text-[var(--text-primary)]"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="kn">ಕನ್ನಡ</option>
            <option value="ta">தமிழ்</option>
            <option value="te">తెలుగు</option>
          </select>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6 max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* 2. Quick Help Banner */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl p-6 text-white shadow-xl shadow-blue-500/20 relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <div className="flex items-center gap-3 mb-2 relative z-10">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm"><Mic className="w-6 h-6" /></div>
            <h2 className="text-2xl font-extrabold">{t.need_help || 'Need Help?'}</h2>
          </div>
          <p className="text-blue-100 font-medium text-sm relative z-10 mb-6">{t.learn_report || 'Learn how to report and track your complaint easily and safely.'}</p>
          <button className="w-full py-3 bg-white text-blue-600 font-extrabold rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition-transform">
            <PlayCircle className="w-5 h-5" /> {t.watch_demo || 'Watch Demo'}
          </button>
        </div>

        {/* 3. Main Help Sections */}
        <div className="space-y-3">
          {sections.map((section) => (
            <div 
              key={section.id} 
              className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl overflow-hidden transition-all duration-300"
            >
              <button 
                onClick={() => toggleSection(section.id)}
                className="w-full p-5 flex items-center justify-between text-left active:bg-[var(--surface-dim)] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[var(--surface-dim)] rounded-xl">
                    {section.icon}
                  </div>
                  <span className="font-extrabold text-[var(--text-primary)]">{section.title}</span>
                </div>
                <ChevronDown className={`w-5 h-5 text-[var(--text-muted)] transition-transform duration-300 ${openSection === section.id ? 'rotate-180' : ''}`} />
              </button>
              
              <div 
                className={`grid transition-all duration-300 ease-in-out ${
                  openSection === section.id ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="p-5 pt-0 border-t border-[var(--border)] mt-2">
                    {section.content}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 4. Bottom Section */}
        <div className="pt-6 hidden">
          <p className="text-center font-bold text-[var(--text-muted)] mb-4">Still need help?</p>
          <div className="grid grid-cols-2 gap-3">
            <button className="py-4 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-2xl font-extrabold flex flex-col items-center justify-center gap-2 active:scale-95 transition-transform">
              <Phone className="w-6 h-6" />
              <span className="text-sm">Call Support</span>
            </button>
            <button className="py-4 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-2xl font-extrabold flex flex-col items-center justify-center gap-2 active:scale-95 transition-transform">
              <MessageSquare className="w-6 h-6" />
              <span className="text-sm">Chat / Feedback</span>
            </button>
          </div>
        </div>

      </div>

      {/* 5. Floating Help Button */}
      <button className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full shadow-xl shadow-blue-500/30 flex items-center justify-center text-white active:scale-90 transition-transform z-50">
        <HelpCircle className="w-7 h-7" />
      </button>

    </div>
  );
}
