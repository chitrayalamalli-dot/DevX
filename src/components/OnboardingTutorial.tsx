'use client';

import { useState, useEffect } from 'react';
import { useUiStore, dict } from '@/store/uiStore';
import { ShieldAlert, Search, Users, ArrowRight, Check } from 'lucide-react';

export default function OnboardingTutorial() {
  const { language } = useUiStore();
  const t = dict[language];
  const [show, setShow] = useState(false);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const hasSeen = localStorage.getItem('ns_has_seen_tutorial');
    if (!hasSeen) {
      setShow(true);
    }
  }, []);

  if (!show) return null;

  const slides = [
    {
      icon: <ShieldAlert className="w-16 h-16 text-blue-500 mb-4" />,
      title: 'Welcome to Nyaya Setu',
      desc: 'Your voice matters. Report issues securely and help make your community a better place.',
      color: 'bg-blue-50 dark:bg-blue-900/20'
    },
    {
      icon: <Search className="w-16 h-16 text-emerald-500 mb-4" />,
      title: 'Track Progress',
      desc: 'Use your unique ID to track the real-time status of your complaint until it is resolved.',
      color: 'bg-emerald-50 dark:bg-emerald-900/20'
    },
    {
      icon: <Users className="w-16 h-16 text-purple-500 mb-4" />,
      title: 'Community Power',
      desc: 'Upvote and verify complaints from others to increase their priority and trust score.',
      color: 'bg-purple-50 dark:bg-purple-900/20'
    }
  ];

  const current = slides[slide];

  const handleNext = () => {
    if (slide < slides.length - 1) {
      setSlide(slide + 1);
    } else {
      localStorage.setItem('ns_has_seen_tutorial', 'true');
      setShow(false);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('ns_has_seen_tutorial', 'true');
    setShow(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className={`w-full max-w-sm rounded-3xl p-6 shadow-2xl relative overflow-hidden transition-colors duration-500 ${current.color}`} style={{backgroundColor: 'var(--surface-card)'}}>
        
        {/* Skip button */}
        <button 
          onClick={handleSkip}
          className="absolute top-4 right-4 text-xs font-bold px-3 py-1.5 rounded-full"
          style={{background: 'var(--surface-dim)', color: 'var(--text-muted)'}}
        >
          Skip
        </button>

        <div className="flex flex-col items-center text-center mt-6 mb-8">
          {current.icon}
          <h2 className="text-2xl font-bold mb-2" style={{color: 'var(--text-primary)'}}>{current.title}</h2>
          <p className="text-sm leading-relaxed" style={{color: 'var(--text-secondary)'}}>{current.desc}</p>
        </div>

        {/* Indicators */}
        <div className="flex justify-center gap-2 mb-8">
          {slides.map((_, i) => (
            <div 
              key={i} 
              className={`h-1.5 rounded-full transition-all duration-300 ${i === slide ? 'w-6 bg-blue-600' : 'w-1.5 bg-gray-300 dark:bg-gray-600'}`} 
            />
          ))}
        </div>

        {/* Action */}
        <button 
          onClick={handleNext}
          className="w-full py-4 rounded-2xl bg-blue-600 text-white font-bold flex items-center justify-center gap-2 transition active:scale-[0.98]"
        >
          {slide === slides.length - 1 ? (
            <>Get Started <Check className="w-5 h-5" /></>
          ) : (
            <>Next <ArrowRight className="w-5 h-5" /></>
          )}
        </button>
      </div>
    </div>
  );
}
