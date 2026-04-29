'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useComplaintStore, LocationData } from '@/store/complaintStore';
import { useAuthStore } from '@/store/authStore';
import { useUiStore, dict } from '@/store/uiStore';
import { Mic, Keyboard, CheckCircle2, Droplets, Construction, ShieldAlert, Zap, TreePine, Square, EyeOff, Eye, Copy, ArrowLeft } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import LocationPicker from '@/components/LocationPicker';

const CATEGORIES = [
  { id: 'water', labelKey: 'water', icon: Droplets, color: 'text-blue-600 bg-blue-100' },
  { id: 'roads', labelKey: 'roads', icon: Construction, color: 'text-orange-600 bg-orange-100' },
  { id: 'safety', labelKey: 'safety', icon: ShieldAlert, color: 'text-red-600 bg-red-100' },
  { id: 'electricity', labelKey: 'electricity', icon: Zap, color: 'text-yellow-600 bg-yellow-100' },
  { id: 'environment', labelKey: 'other', icon: TreePine, color: 'text-green-600 bg-green-100' },
];

export default function ComplaintSubmission() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get('mode') || 'voice';

  const [mode, setMode] = useState<'voice' | 'text'>(initialMode as 'voice' | 'text');
  const [isRecording, setIsRecording] = useState(false);
  const [text, setText] = useState('');
  const [category, setCategory] = useState<string>('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [micError, setMicError] = useState('');
  const [location, setLocation] = useState<LocationData | null>(null);

  const { language } = useUiStore();
  const t = dict[language];
  const { addComplaint } = useComplaintStore();
  const { user } = useAuthStore();
  
  const recognitionRef = useRef<any>(null);

  // Initialize SpeechRecognition once
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      setMode('text');
      return;
    }

    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch {}
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : language === 'ta' ? 'ta-IN' : language === 'te' ? 'te-IN' : 'en-US';

    recognition.onresult = (event: any) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setText(transcript);
    };

    recognition.onerror = (event: any) => {
      setIsRecording(false);
      if (event.error === 'not-allowed') {
        setMicError('Microphone access denied. Allow it in browser settings.');
      } else {
        setMicError(`Speech error: ${event.error}. Please type your complaint instead.`);
      }
      setMode('text');
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;

    return () => {
      try { recognition.abort(); } catch {}
    };
  }, [language]);

  const startRecording = useCallback(async () => {
    setMicError('');
    if (!recognitionRef.current) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
    } catch (permErr: any) {
      setMicError('Microphone blocked! Please allow microphone access.');
      setMode('text');
      return;
    }

    try { recognitionRef.current.abort(); } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));

    try {
      if (!text) setText(''); // only clear if empty so they can resume
      recognitionRef.current.start();
      setIsRecording(true);
    } catch (err: any) {
      setMode('text');
    }
  }, [text]);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current && isRecording) {
      try { recognitionRef.current.stop(); } catch {}
    }
    setIsRecording(false);
  }, [isRecording]);

  const handleSubmit = async () => {
    if (!text.trim() || !category) return;
    setIsSubmitting(true);
    try {
      const summary = text.length > 60 ? text.substring(0, 57) + '...' : text;
      const id = await addComplaint({
        text: `[${category.toUpperCase()}] ${text}`,
        summary,
        is_anonymous: isAnonymous,
        is_sensitive: false,
        location: location || undefined,
      });
      setSubmittedId(id);
    } catch {
      alert('Failed to submit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = () => {
    if (submittedId) {
      navigator.clipboard.writeText(submittedId);
      alert('ID Copied!');
    }
  };

  // ---- SUCCESS SCREEN ----
  if (submittedId) {
    return (
      <div className="px-4 py-8 flex flex-col items-center justify-center min-h-[80vh] animate-in fade-in zoom-in duration-500">
        <div className="w-32 h-32 rounded-full bg-emerald-100 flex items-center justify-center mb-8 relative">
          <div className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-20"></div>
          <CheckCircle2 className="w-16 h-16 text-emerald-600" />
        </div>
        
        <h2 className="text-3xl font-extrabold text-[var(--text-primary)] mb-2 text-center">{t.complaint_success || 'Complaint Submitted!'}</h2>
        <p className="text-lg text-[var(--text-muted)] mb-8 text-center max-w-xs">{t.slogan}</p>
        
        <div className="w-full max-w-sm bg-[var(--surface)] border-2 border-[var(--border)] rounded-3xl p-6 mb-8 text-center shadow-lg">
          <p className="text-sm font-bold text-[var(--text-muted)] uppercase tracking-widest mb-2">{t.your_id_is}</p>
          <div className="flex items-center justify-center gap-3">
            <code className="text-2xl font-mono font-bold text-blue-600">{submittedId.slice(0,8)}</code>
            <button onClick={copyToClipboard} className="p-2 bg-blue-50 text-blue-600 rounded-xl active:scale-95 transition-transform">
              <Copy className="w-5 h-5" />
            </button>
          </div>
        </div>

        <button onClick={() => router.push(`/user/track?id=${submittedId}`)} className="w-full max-w-sm py-4 rounded-full bg-blue-600 text-white font-extrabold text-lg shadow-xl shadow-blue-500/30 active:scale-[0.98] transition-transform">
          {t.track_button}
        </button>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24 max-w-md mx-auto">
      
      <div className="flex items-center gap-3">
        <button onClick={() => router.push('/user/home')} className="p-2 bg-[var(--surface)] border border-[var(--border)] rounded-full text-[var(--text-primary)]">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">{t.speak_complaint || 'Report Issue'}</h1>
      </div>

      {/* Tabs */}
      <div className="flex p-1.5 bg-[var(--surface)] border border-[var(--border)] rounded-full shadow-inner">
        <button
          onClick={() => setMode('voice')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-full font-bold transition-all ${mode === 'voice' ? 'bg-blue-600 text-white shadow-md' : 'text-[var(--text-muted)]'}`}
        >
          <Mic className="w-5 h-5" /> Voice
        </button>
        <button
          onClick={() => setMode('text')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-full font-bold transition-all ${mode === 'text' ? 'bg-emerald-600 text-white shadow-md' : 'text-[var(--text-muted)]'}`}
        >
          <Keyboard className="w-5 h-5" /> Type
        </button>
      </div>

      {/* Input Area */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 shadow-sm">
        {mode === 'voice' ? (
          <div className="flex flex-col items-center">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`relative w-32 h-32 rounded-full flex items-center justify-center transition-all active:scale-95 shadow-xl mb-6 ${
                isRecording
                  ? 'bg-red-500 shadow-red-500/40 animate-pulse'
                  : 'bg-blue-600 shadow-blue-500/40'
              }`}
            >
              {isRecording ? <Square className="w-12 h-12 text-white fill-white" /> : <Mic className="w-14 h-14 text-white" />}
            </button>
            <h3 className={`text-xl font-bold mb-2 ${isRecording ? 'text-red-500' : 'text-[var(--text-primary)]'}`}>
              {isRecording ? t.recording : t.record_voice}
            </h3>
            {text && (
              <div className="w-full bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl border border-blue-100 dark:border-blue-900/50 mt-4">
                <p className="text-[var(--text-primary)] font-medium leading-relaxed">{text}</p>
                <div className="flex justify-end mt-2">
                  <button onClick={() => setMode('text')} className="text-xs font-bold text-blue-600 underline">Edit Text</button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t.enter_details}
              className="w-full h-40 bg-[var(--surface-dim)] border-none rounded-2xl p-4 text-lg text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
            />
          </div>
        )}
      </div>

      {/* Category Selection */}
      <div>
        <h3 className="text-sm font-bold text-[var(--text-muted)] uppercase tracking-wider mb-3">{t.category}</h3>
        <div className="grid grid-cols-2 gap-3">
          {CATEGORIES.map(cat => {
            const Icon = cat.icon;
            const isSelected = category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`p-4 rounded-2xl border-2 flex items-center gap-3 transition-all active:scale-95 ${
                  isSelected 
                    ? `border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md` 
                    : `border-[var(--border)] bg-[var(--surface)] opacity-70 hover:opacity-100`
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${cat.color} ${isSelected ? 'scale-110' : ''}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`font-bold ${isSelected ? 'text-blue-700 dark:text-blue-400' : 'text-[var(--text-primary)]'}`}>
                  {t[(cat as any).labelKey] || cat.id}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Location */}
      <LocationPicker location={location} onLocationChange={setLocation} />

      {/* Anonymity Toggle */}
      <div className={`p-5 rounded-3xl border-2 transition-all cursor-pointer ${isAnonymous ? 'bg-indigo-50 border-indigo-200 dark:bg-indigo-900/20 dark:border-indigo-800' : 'bg-[var(--surface)] border-[var(--border)]'}`} onClick={() => setIsAnonymous(!isAnonymous)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isAnonymous ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'bg-gray-200 text-gray-500 dark:bg-gray-800'}`}>
              {isAnonymous ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
            </div>
            <div>
              <h3 className={`font-extrabold text-lg ${isAnonymous ? 'text-indigo-900 dark:text-indigo-300' : 'text-[var(--text-primary)]'}`}>
                {isAnonymous ? t.submit_anon : 'Identity Visible'}
              </h3>
              <p className={`text-sm font-medium ${isAnonymous ? 'text-indigo-700/80 dark:text-indigo-400/80' : 'text-[var(--text-muted)]'}`}>
                {isAnonymous ? t.submit_anon_desc : 'Your name will be sent to authorities'}
              </p>
            </div>
          </div>
          {/* Custom Toggle UI */}
          <div className={`w-14 h-8 rounded-full p-1 transition-colors ${isAnonymous ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-700'}`}>
            <div className={`w-6 h-6 rounded-full bg-white transition-transform ${isAnonymous ? 'translate-x-6' : 'translate-x-0'}`}></div>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={isSubmitting || !text.trim() || !category}
        className="w-full py-5 rounded-full bg-blue-600 text-white font-extrabold text-xl shadow-xl shadow-blue-500/30 active:scale-[0.98] transition-transform disabled:opacity-50 disabled:shadow-none mt-8 flex items-center justify-center gap-2"
      >
        {isSubmitting ? '...' : t.submit_complaint}
      </button>

    </div>
  );
}
