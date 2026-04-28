'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useComplaintStore, LocationData } from '@/store/complaintStore';
import { useUiStore, dict } from '@/store/uiStore';
import { Mic, Keyboard, Search, CheckCircle2, Droplets, Construction, ShieldAlert, Zap, TreePine, Square } from 'lucide-react';
import { useRouter } from 'next/navigation';
import LocationPicker from '@/components/LocationPicker';
import BackButton from '@/components/BackButton';

const CATEGORIES = [
  { id: 'water', label: 'Water', icon: Droplets, color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' },
  { id: 'roads', label: 'Roads', icon: Construction, color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300' },
  { id: 'safety', label: 'Safety', icon: ShieldAlert, color: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' },
  { id: 'electricity', label: 'Power', icon: Zap, color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300' },
  { id: 'environment', label: 'Environ.', icon: TreePine, color: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' },
];

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [text, setText] = useState('');
  const [showTypeInput, setShowTypeInput] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [isSensitive, setIsSensitive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [micError, setMicError] = useState('');
  const [location, setLocation] = useState<LocationData | null>(null);

  const { language } = useUiStore();
  const t = dict[language];
  const { addComplaint, complaints } = useComplaintStore();
  const router = useRouter();
  const recognitionRef = useRef<any>(null);
  const textRef = useRef(text);

  // Keep textRef in sync with text state
  useEffect(() => {
    textRef.current = text;
  }, [text]);

  // Initialize SpeechRecognition once
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      setShowTypeInput(true);
      return;
    }

    // Abort previous instance if language changed
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch {}
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';

    recognition.onresult = (event: any) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setText(transcript);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech error:', event.error);
      setIsRecording(false);
      if (event.error === 'not-allowed') {
        setMicError('Microphone access denied. Click the 🔒 icon in your browser address bar → Allow microphone.');
      } else if (event.error === 'no-speech') {
        setMicError('No speech detected. Please try speaking again.');
      } else if (event.error === 'network') {
        setMicError('Network error. Speech recognition needs an internet connection in Chrome.');
      } else if (event.error === 'aborted') {
        // User or system aborted — don't show error
        return;
      } else {
        setMicError(`Speech error: ${event.error}. Please type your complaint instead.`);
      }
      setShowTypeInput(true);
    };

    recognition.onend = () => {
      setIsRecording(false);
      setShowTypeInput(true);
    };

    recognitionRef.current = recognition;

    return () => {
      try { recognition.abort(); } catch {}
    };
  }, [language]);

  const startRecording = useCallback(async () => {
    setMicError('');

    if (!recognitionRef.current) {
      setSpeechSupported(false);
      setShowTypeInput(true);
      setMicError('Voice recording is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    // First, request microphone permission explicitly
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Got permission — stop the stream immediately, SpeechRecognition will handle it
      stream.getTracks().forEach(track => track.stop());
    } catch (permErr: any) {
      console.error('Mic permission error:', permErr);
      if (permErr.name === 'NotAllowedError') {
        setMicError('Microphone blocked! Click the 🔒 icon in your browser address bar → Allow microphone → Reload page.');
      } else if (permErr.name === 'NotFoundError') {
        setMicError('No microphone found. Please connect a microphone and try again.');
      } else {
        setMicError('Cannot access microphone. Please check your device settings.');
      }
      setShowTypeInput(true);
      return;
    }

    // Abort previous session if any
    try { recognitionRef.current.abort(); } catch {}

    // Small delay to let abort complete
    await new Promise(resolve => setTimeout(resolve, 100));

    try {
      setText('');
      recognitionRef.current.start();
      setIsRecording(true);
    } catch (err: any) {
      console.error('Failed to start recording:', err);
      if (err.name === 'InvalidStateError') {
        // Already running — try stopping and restarting
        try {
          recognitionRef.current.abort();
          await new Promise(resolve => setTimeout(resolve, 200));
          recognitionRef.current.start();
          setIsRecording(true);
          return;
        } catch {}
      }
      setMicError('Could not start voice recording. Please type your complaint below.');
      setShowTypeInput(true);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current && isRecording) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setIsRecording(false);
    setShowTypeInput(true);
  }, [isRecording]);

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setIsSubmitting(true);
    try {
      const summary = text.length > 60 ? text.substring(0, 57) + '...' : text;
      const id = await addComplaint({
        text,
        summary,
        is_anonymous: isAnonymous,
        is_sensitive: isSensitive,
        location: location || undefined,
      });
      setSubmittedId(id);
      setText('');
      setShowTypeInput(false);
      setLocation(null);
    } catch {
      alert('Failed to submit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resolvedComplaints = complaints.filter(c => c.status === 'resolved').slice(0, 3);

  // ---- SUCCESS SCREEN ----
  if (submittedId) {
    return (
      <div className="px-4 py-8 flex flex-col items-center justify-center min-h-[70vh]">
        <div className="floating">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 to-blue-500 flex items-center justify-center mb-6 mx-auto shadow-lg">
            <CheckCircle2 className="w-12 h-12 text-white" />
          </div>
        </div>
        <h2 className="text-2xl font-bold mb-2" style={{color:'var(--text-primary)'}}>{t.complaint_success}</h2>
        <p className="text-sm mb-6" style={{color:'var(--text-secondary)'}}>{t.your_id_is}</p>
        <div className="card px-6 py-4 mb-8 text-center">
          <code className="text-2xl font-mono font-bold text-blue-600 dark:text-blue-400 select-all">{submittedId}</code>
        </div>
        <div className="flex gap-3 w-full max-w-xs">
          <button onClick={() => router.push(`/user/track?id=${submittedId}`)} className="flex-1 py-3 rounded-2xl bg-blue-600 text-white font-semibold text-sm">
            {t.track_my_complaint}
          </button>
          <button onClick={() => setSubmittedId(null)} className="flex-1 py-3 rounded-2xl font-semibold text-sm" style={{background:'var(--surface-card)', color:'var(--text-primary)', border:'1px solid var(--border)'}}>
            New Report
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 space-y-6">
      <BackButton />
      {/* Hero */}
      <div className="text-center pt-2 pb-4">
        <h1 className="text-[26px] font-extrabold leading-tight mb-2" style={{color:'var(--text-primary)'}}>{t.hero_title}</h1>
        <p className="text-sm leading-relaxed max-w-[280px] mx-auto" style={{color:'var(--text-secondary)'}}>{t.hero_subtitle}</p>
      </div>

      {/* Big Mic Button */}
      <div className="flex justify-center py-4">
        <button
          onClick={isRecording ? stopRecording : startRecording}
          className={`relative w-[140px] h-[140px] rounded-full flex items-center justify-center transition-all active:scale-95 ${
            isRecording
              ? 'bg-red-500 mic-btn-recording'
              : 'bg-gradient-to-br from-blue-500 to-blue-600 mic-btn'
          }`}
          aria-label={isRecording ? 'Stop recording' : 'Start voice recording'}
        >
          {isRecording ? (
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-[3px]">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className={`w-[4px] bg-white rounded-full soundbar-${i}`} style={{height:12}} />
                ))}
              </div>
              <Square className="w-6 h-6 text-white fill-white" />
            </div>
          ) : (
            <Mic className="w-16 h-16 text-white" />
          )}
        </button>
      </div>

      <p className="text-center text-sm font-medium" style={{color: isRecording ? '#ef4444' : 'var(--text-secondary)'}}>
        {isRecording ? (
          <span>{t.recording}<br/><span className="text-xs opacity-70">{t.tap_to_stop}</span></span>
        ) : (
          speechSupported ? t.record_voice : 'Voice not supported in this browser. Type below.'
        )}
      </p>

      {/* Error Message */}
      {micError && (
        <div className="card p-3 border-l-4 border-orange-400 bg-orange-50 dark:bg-orange-900/10">
          <p className="text-sm text-orange-700 dark:text-orange-300">{micError}</p>
        </div>
      )}

      {/* Text Area (shows after recording or when user clicks Type Instead) */}
      {(text || showTypeInput) && (
        <div className="card p-4 space-y-3">
          {text && (
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                {isRecording ? '🎙️ Live Transcription' : '✅ Transcribed'}
              </span>
            </div>
          )}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={language === 'hi' ? 'यहाँ टाइप करें या माइक बटन दबाएं...' : 'Type your complaint here or tap the mic button above...'}
            className="w-full h-28 p-3 rounded-xl text-sm resize-none border"
            style={{background:'var(--surface-dim)', borderColor:'var(--border)', color:'var(--text-primary)'}}
          />

          {/* Category chips */}
          {text.trim() && (
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.slice(0, 2).map(cat => {
                const Icon = cat.icon;
                return (
                  <span key={cat.id} className={`chip ${cat.color}`}>
                    <Icon className="w-3 h-3" />
                    {cat.label}
                  </span>
                );
              })}
            </div>
          )}

          {/* Location Picker */}
          <LocationPicker location={location} onLocationChange={setLocation} />

          {/* ── Identity Selection ── */}
          <div className="space-y-2 pt-1">
            <p className="text-xs font-bold uppercase tracking-wider" style={{color:'var(--text-muted)'}}>
              How do you want to report?
            </p>
            <div className="grid grid-cols-2 gap-2">
              {/* Anonymous Card */}
              <button
                type="button"
                onClick={() => setIsAnonymous(true)}
                className={`card p-4 text-center transition-all active:scale-[0.97] ${
                  isAnonymous ? 'ring-2 ring-blue-500 shadow-md' : 'opacity-60'
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl mx-auto mb-2 flex items-center justify-center text-2xl ${
                  isAnonymous ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-gray-100 dark:bg-gray-800'
                }`}>
                  🕶️
                </div>
                <p className="text-sm font-bold mb-0.5" style={{color:'var(--text-primary)'}}>Hide My Name</p>
                <p className="text-[10px] leading-tight" style={{color:'var(--text-muted)'}}>
                  Your identity will not be shown
                </p>
                {isAnonymous && (
                  <div className="mt-2 text-[10px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400 px-2 py-0.5 rounded-full inline-block">
                    ✓ Selected
                  </div>
                )}
              </button>

              {/* Show Name Card */}
              <button
                type="button"
                onClick={() => setIsAnonymous(false)}
                className={`card p-4 text-center transition-all active:scale-[0.97] ${
                  !isAnonymous ? 'ring-2 ring-emerald-500 shadow-md' : 'opacity-60'
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl mx-auto mb-2 flex items-center justify-center text-2xl ${
                  !isAnonymous ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-gray-100 dark:bg-gray-800'
                }`}>
                  👤
                </div>
                <p className="text-sm font-bold mb-0.5" style={{color:'var(--text-primary)'}}>Show My Name</p>
                <p className="text-[10px] leading-tight" style={{color:'var(--text-muted)'}}>
                  Your name will be visible
                </p>
                {!isAnonymous && (
                  <div className="mt-2 text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400 px-2 py-0.5 rounded-full inline-block">
                    ✓ Selected
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* ── Sensitivity Selection ── */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider" style={{color:'var(--text-muted)'}}>
              Complaint sensitivity
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsSensitive(false)}
                className={`card p-4 text-center transition-all active:scale-[0.97] ${
                  !isSensitive ? 'ring-2 ring-blue-500 shadow-md' : 'opacity-60'
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl mx-auto mb-2 flex items-center justify-center text-2xl ${
                  !isSensitive ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-gray-100 dark:bg-gray-800'
                }`}>
                  📢
                </div>
                <p className="text-sm font-bold mb-0.5" style={{color:'var(--text-primary)'}}>Normal</p>
                <p className="text-[10px] leading-tight" style={{color:'var(--text-muted)'}}>
                  Visible to all users
                </p>
                {!isSensitive && (
                  <div className="mt-2 text-[10px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400 px-2 py-0.5 rounded-full inline-block">
                    ✓ Selected
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsSensitive(true)}
                className={`card p-4 text-center transition-all active:scale-[0.97] ${
                  isSensitive ? 'ring-2 ring-red-500 shadow-md' : 'opacity-60'
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl mx-auto mb-2 flex items-center justify-center text-2xl ${
                  isSensitive ? 'bg-red-100 dark:bg-red-900/30' : 'bg-gray-100 dark:bg-gray-800'
                }`}>
                  ⚠️
                </div>
                <p className="text-sm font-bold mb-0.5" style={{color:'var(--text-primary)'}}>Sensitive</p>
                <p className="text-[10px] leading-tight" style={{color:'var(--text-muted)'}}>
                  Only admin can see details
                </p>
                {isSensitive && (
                  <div className="mt-2 text-[10px] font-bold text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400 px-2 py-0.5 rounded-full inline-block">
                    ✓ Selected
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* ── Summary Preview ── */}
          <div className="p-3 rounded-xl space-y-1.5" style={{background:'var(--surface-dim)'}}>
            <p className="text-[10px] font-bold uppercase tracking-wider" style={{color:'var(--text-muted)'}}>
              Submission Summary
            </p>
            <div className="flex flex-wrap gap-2">
              <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full inline-flex items-center gap-1 ${
                isAnonymous
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                  : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
              }`}>
                {isAnonymous ? '🕶️ Anonymous' : '👤 Name Visible'}
              </span>
              {location && (
                <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full inline-flex items-center gap-1 ${
                  location.hideExact
                    ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300'
                    : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
                }`}>
                  {location.hideExact ? '🌐 Approximate Area' : '📍 Exact Location'}
                </span>
              )}
              <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full inline-flex items-center gap-1 ${
                isSensitive
                  ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
              }`}>
                {isSensitive ? '⚠️ Sensitive' : '📢 Normal'}
              </span>
            </div>
            <p className="text-[10px]" style={{color:'var(--text-muted)'}}>
              You can change these settings before submitting.
            </p>
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !text.trim()}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-500 text-white font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.98] shadow-lg"
          >
            {isSubmitting ? 'Submitting...' : t.submit_complaint}
          </button>
        </div>
      )}

      {/* Secondary Actions (only when text input is hidden) */}
      {!showTypeInput && !text && (
        <div className="flex gap-3">
          <button
            onClick={() => setShowTypeInput(true)}
            className="flex-1 card flex items-center justify-center gap-2 py-4 text-sm font-semibold transition active:scale-[0.98]"
            style={{color:'var(--text-primary)'}}
          >
            <Keyboard className="w-5 h-5 text-blue-500" />
            {t.type_complaint}
          </button>
          <button
            onClick={() => router.push('/user/track')}
            className="flex-1 card flex items-center justify-center gap-2 py-4 text-sm font-semibold transition active:scale-[0.98]"
            style={{color:'var(--text-primary)'}}
          >
            <Search className="w-5 h-5 text-emerald-500" />
            {t.track_my_complaint}
          </button>
        </div>
      )}

      {/* Recently Resolved */}
      {resolvedComplaints.length > 0 && (
        <div>
          <h3 className="text-sm font-bold mb-3" style={{color:'var(--text-secondary)'}}>{t.recent_resolved}</h3>
          <div className="space-y-2">
            {resolvedComplaints.map(c => (
              <div key={c.id} className="card px-4 py-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 text-sm">✔️</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{color:'var(--text-primary)'}}>{c.summary}</p>
                  <p className="text-[11px]" style={{color:'var(--text-muted)'}}>{new Date(c.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
