'use client';

import { useUiStore, dict } from '@/store/uiStore';
import { Languages, Moon, Sun, ShieldCheck, HelpCircle, Info, ChevronRight } from 'lucide-react';

export default function SettingsPage() {
  const { language, setLanguage, theme, toggleTheme } = useUiStore();
  const t = dict[language];

  const sections = [
    {
      title: t.language_label,
      items: [
        {
          icon: <Languages className="w-5 h-5 text-blue-500" />,
          label: t.language_label,
          value: language === 'en' ? 'English' : 'हिन्दी',
          action: () => setLanguage(language === 'en' ? 'hi' : 'en'),
        },
      ],
    },
    {
      title: t.theme_label,
      items: [
        {
          icon: theme === 'dark' ? <Moon className="w-5 h-5 text-indigo-400" /> : <Sun className="w-5 h-5 text-yellow-500" />,
          label: t.theme_label,
          value: theme === 'dark' ? 'Dark' : 'Light',
          action: toggleTheme,
        },
      ],
    },
    {
      title: t.privacy_label,
      items: [
        {
          icon: <ShieldCheck className="w-5 h-5 text-emerald-500" />,
          label: t.privacy_label,
          value: 'Anonymous by default',
          action: () => {},
        },
      ],
    },
    {
      title: t.help_label,
      items: [
        {
          icon: <HelpCircle className="w-5 h-5 text-orange-500" />,
          label: t.help_label,
          value: '',
          action: () => {},
        },
        {
          icon: <Info className="w-5 h-5 text-blue-500" />,
          label: t.about_label,
          value: 'v1.0.0',
          action: () => {},
        },
      ],
    },
  ];

  return (
    <div className="px-4 py-6 space-y-6">
      <h1 className="text-xl font-bold" style={{color:'var(--text-primary)'}}>{t.settings}</h1>

      {sections.map((section, si) => (
        <div key={si} className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider px-1 mb-2" style={{color:'var(--text-muted)'}}>
            {section.title}
          </p>
          <div className="card overflow-hidden divide-y" style={{borderColor:'var(--border)'}}>
            {section.items.map((item, ii) => (
              <button
                key={ii}
                onClick={item.action}
                className="w-full flex items-center gap-3 px-4 py-3.5 transition active:bg-[var(--surface-dim)]"
              >
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{background:'var(--surface-dim)'}}>
                  {item.icon}
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium" style={{color:'var(--text-primary)'}}>{item.label}</p>
                </div>
                <div className="flex items-center gap-1">
                  {item.value && (
                    <span className="text-xs" style={{color:'var(--text-muted)'}}>{item.value}</span>
                  )}
                  <ChevronRight className="w-4 h-4" style={{color:'var(--text-muted)'}} />
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}

      {/* About Footer */}
      <div className="text-center pt-4 pb-8">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center mx-auto mb-3">
          <ShieldCheck className="w-6 h-6 text-white" />
        </div>
        <p className="text-sm font-bold" style={{color:'var(--text-primary)'}}>Voice2Justice</p>
        <p className="text-xs mt-1" style={{color:'var(--text-muted)'}}>Your Voice. Your Justice. Your Safety.</p>
        <p className="text-[10px] mt-3" style={{color:'var(--text-muted)'}}>Built for communities that deserve to be heard.</p>
      </div>
    </div>
  );
}
