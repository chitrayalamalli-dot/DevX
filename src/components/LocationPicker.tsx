'use client';

import { useState, useCallback, useEffect } from 'react';
import { LocationData } from '@/store/complaintStore';
import { MapPin, Navigation, X, Check, Loader2, Shield, RefreshCw, Edit3 } from 'lucide-react';

interface Props {
  location: LocationData | null;
  onLocationChange: (loc: LocationData | null) => void;
}

type Step = 'idle' | 'detecting' | 'confirm' | 'manual' | 'presets' | 'done';
type Accuracy = 'high' | 'medium' | 'low';

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=14&addressdetails=1`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const data = await res.json();
    const a = data.address || {};
    const parts = [a.neighbourhood || a.suburb || a.village || '', a.city || a.town || a.county || '', a.state || ''].filter(Boolean);
    return parts.join(', ') || data.display_name?.split(',').slice(0, 3).join(',') || 'Unknown area';
  } catch { return 'Location detected (name unavailable)'; }
}

function getAccuracy(meters: number): Accuracy {
  if (meters <= 50) return 'high';
  if (meters <= 200) return 'medium';
  return 'low';
}

const ACCURACY_UI = {
  high: { label: '🟢 High Accuracy', cls: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400' },
  medium: { label: '🟡 Medium Accuracy', cls: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 dark:text-yellow-400' },
  low: { label: '🔴 Low Accuracy', cls: 'text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400' },
};

const PRESETS = [
  { areaName: 'Whitefield, Bangalore', lat: 12.9698, lng: 77.75 },
  { areaName: 'Koramangala, Bangalore', lat: 12.9352, lng: 77.6245 },
  { areaName: 'Indiranagar, Bangalore', lat: 12.9784, lng: 77.6408 },
  { areaName: 'MG Road, Bangalore', lat: 12.9756, lng: 77.6065 },
  { areaName: 'Jayanagar, Bangalore', lat: 12.9308, lng: 77.5838 },
  { areaName: 'Electronic City, Bangalore', lat: 12.8456, lng: 77.6603 },
];

export default function LocationPicker({ location, onLocationChange }: Props) {
  const [step, setStep] = useState<Step>(location ? 'done' : 'idle');
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState('');
  const [manualText, setManualText] = useState('');
  const [pendingLoc, setPendingLoc] = useState<{ areaName: string; lat: number; lng: number; accuracy: Accuracy } | null>(null);

  useEffect(() => { if (location) setStep('done'); }, [location]);

  const detectGPS = useCallback(async () => {
    setStep('detecting');
    setDetecting(true);
    setError('');

      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true, timeout: 20000, maximumAge: 0, // force fresh location
        });
      });

      // Small delay for better GPS fix
      await new Promise(r => setTimeout(r, 1500));

      const { latitude, longitude, accuracy: acc } = pos.coords;
      const areaName = await reverseGeocode(latitude, longitude);
      const accuracy = getAccuracy(acc || 999);

      setPendingLoc({ areaName, lat: latitude, lng: longitude, accuracy });
      setStep('confirm');
    } catch (err: any) {
      setDetecting(false);
      if (err.code === 1) setError('Location permission denied. Please allow in browser settings.');
      else if (err.code === 2) setError('Unable to detect exact location. Please select manually or try again.');
      else if (err.code === 3) setError('Location request timed out. Please select manually or try again.');
      else setError('Unable to detect exact location. Please select manually or try again.');
      setStep('idle');
    } finally {
      setDetecting(false);
    }
  }, []);

  const confirmLocation = () => {
    if (!pendingLoc) return;
    onLocationChange({ areaName: pendingLoc.areaName, lat: pendingLoc.lat, lng: pendingLoc.lng, hideExact: true, verified: true });
    setStep('done');
  };

  const submitManual = () => {
    if (!manualText.trim()) return;
    onLocationChange({ areaName: manualText.trim(), hideExact: true, verified: false });
    setManualText('');
    setStep('done');
  };

  const selectPreset = (p: typeof PRESETS[0]) => {
    onLocationChange({ ...p, hideExact: true, verified: false });
    setStep('done');
  };

  const removeLocation = () => { onLocationChange(null); setStep('idle'); setPendingLoc(null); };

  // ─── DONE: Location confirmed ───
  if (step === 'done' && location) {
    return (
      <div className="space-y-3">
        <div className="card p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold" style={{color:'var(--text-primary)'}}>📍 {location.areaName}</p>
            <div className="flex items-center gap-2 mt-0.5">
              {location.verified && <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5"><Check className="w-2.5 h-2.5" /> GPS Verified</span>}
            </div>
          </div>
          <button onClick={removeLocation} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition">
            <X className="w-4 h-4" style={{color:'var(--text-muted)'}} />
          </button>
        </div>
        {/* Location sharing cards */}
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider px-0.5" style={{color:'var(--text-muted)'}}>Location sharing option</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => onLocationChange({ ...location, hideExact: true })}
              className={`card p-3 text-center transition-all active:scale-[0.97] ${location.hideExact ? 'ring-2 ring-blue-500 shadow-md' : 'opacity-60'}`}>
              <div className={`w-10 h-10 rounded-2xl mx-auto mb-1.5 flex items-center justify-center text-xl ${location.hideExact ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-gray-100 dark:bg-gray-800'}`}>🌐</div>
              <p className="text-xs font-bold" style={{color:'var(--text-primary)'}}>Approximate</p>
              <p className="text-[9px] mt-0.5" style={{color:'var(--text-muted)'}}>Hidden for safety</p>
              {location.hideExact && <div className="mt-1.5 text-[9px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-1.5 py-0.5 rounded-full inline-block">✓ Selected</div>}
            </button>
            <button type="button" onClick={() => onLocationChange({ ...location, hideExact: false })}
              className={`card p-3 text-center transition-all active:scale-[0.97] ${!location.hideExact ? 'ring-2 ring-orange-500 shadow-md' : 'opacity-60'}`}>
              <div className={`w-10 h-10 rounded-2xl mx-auto mb-1.5 flex items-center justify-center text-xl ${!location.hideExact ? 'bg-orange-100 dark:bg-orange-900/30' : 'bg-gray-100 dark:bg-gray-800'}`}>📍</div>
              <p className="text-xs font-bold" style={{color:'var(--text-primary)'}}>Exact Location</p>
              <p className="text-[9px] mt-0.5" style={{color:'var(--text-muted)'}}>Faster resolution</p>
              {!location.hideExact && <div className="mt-1.5 text-[9px] font-bold text-orange-600 bg-orange-50 dark:bg-orange-900/20 px-1.5 py-0.5 rounded-full inline-block">✓ Selected</div>}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── DETECTING: Loading state ───
  if (step === 'detecting') {
    return (
      <div className="card p-6 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mx-auto">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
        <div>
          <p className="text-sm font-bold" style={{color:'var(--text-primary)'}}>Detecting your location… ⏳</p>
          <p className="text-xs mt-1 font-semibold text-orange-600 dark:text-orange-400">Allow location access for better accuracy</p>
        </div>
        <div className="flex gap-4 justify-center">
          {[1,2,3].map(i => <div key={i} className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" style={{animationDelay:`${i*200}ms`}} />)}
        </div>
      </div>
    );
  }

  // ─── CONFIRM: Show detected location for user approval ───
  if (step === 'confirm' && pendingLoc) {
    const accUI = ACCURACY_UI[pendingLoc.accuracy];
    return (
      <div className="card p-4 space-y-4">
        <h4 className="text-sm font-bold" style={{color:'var(--text-primary)'}}>📍 Confirm Your Location</h4>
        {/* Mini map preview */}
        <div className="h-28 rounded-xl overflow-hidden relative" style={{background:'linear-gradient(135deg,#dbeafe,#d1fae5)'}}>
          <div className="absolute inset-0 flex items-center justify-center">
            <MapPin className="w-10 h-10 text-red-500 drop-shadow-lg" />
          </div>
          <div className="absolute inset-0 opacity-10">
            {[...Array(4)].map((_,i)=><div key={`h${i}`} className="absolute w-full border-t border-gray-500" style={{top:`${(i+1)*25}%`}}/>)}
            {[...Array(4)].map((_,i)=><div key={`v${i}`} className="absolute h-full border-l border-gray-500" style={{left:`${(i+1)*25}%`}}/>)}
          </div>
        </div>
        {/* Area name */}
        <div className="p-3 rounded-xl" style={{background:'var(--surface-dim)'}}>
          <p className="text-sm font-semibold" style={{color:'var(--text-primary)'}}>🏷️ {pendingLoc.areaName}</p>
          <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${accUI.cls}`}>{accUI.label}</span>
        </div>
        {/* Action buttons */}
        <div className="space-y-2">
          <button onClick={confirmLocation} className="w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition">
            <Check className="w-4 h-4" /> Confirm Location
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={detectGPS} className="py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.97] transition" style={{background:'var(--surface-dim)',color:'var(--text-secondary)'}}>
              <RefreshCw className="w-3.5 h-3.5" /> Retry GPS
            </button>
            <button onClick={() => setStep('manual')} className="py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.97] transition" style={{background:'var(--surface-dim)',color:'var(--text-secondary)'}}>
              <Edit3 className="w-3.5 h-3.5" /> Enter Manually
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── MANUAL: Type area name ───
  if (step === 'manual') {
    return (
      <div className="card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold" style={{color:'var(--text-primary)'}}>✏️ Enter Area Name</h4>
          <button onClick={() => setStep('idle')} className="p-1"><X className="w-4 h-4" style={{color:'var(--text-muted)'}} /></button>
        </div>
        <input type="text" value={manualText} onChange={e => setManualText(e.target.value)}
          placeholder="e.g. Whitefield, Bangalore" autoFocus
          className="w-full px-4 py-3 rounded-xl text-sm border" style={{background:'var(--surface-dim)',borderColor:'var(--border)',color:'var(--text-primary)'}} />
        <button onClick={submitManual} disabled={!manualText.trim()}
          className="w-full py-3 rounded-2xl bg-blue-600 text-white font-bold text-sm disabled:opacity-40 active:scale-[0.98] transition">
          Confirm Area
        </button>
        <button onClick={() => setStep('presets')} className="w-full py-2 text-xs font-semibold text-center" style={{color:'var(--text-muted)'}}>
          Or select from common areas →
        </button>
      </div>
    );
  }

  // ─── PRESETS: Select from list ───
  if (step === 'presets') {
    return (
      <div className="card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold" style={{color:'var(--text-primary)'}}>🗺️ Select Area</h4>
          <button onClick={() => setStep('idle')} className="p-1"><X className="w-4 h-4" style={{color:'var(--text-muted)'}} /></button>
        </div>
        <div className="space-y-1.5 max-h-48 overflow-y-auto hide-scrollbar">
          {PRESETS.map((p, i) => (
            <button key={i} onClick={() => selectPreset(p)}
              className="w-full flex items-center gap-2.5 p-2.5 rounded-xl transition active:scale-[0.98] text-left" style={{background:'var(--surface-dim)'}}>
              <MapPin className="w-4 h-4 text-red-400 shrink-0" />
              <span className="text-sm" style={{color:'var(--text-primary)'}}>{p.areaName}</span>
            </button>
          ))}
        </div>
        <button onClick={() => setStep('manual')} className="w-full py-2 text-xs font-semibold" style={{color:'var(--text-muted)'}}>
          ✏️ Type area name instead
        </button>
      </div>
    );
  }

  // ─── IDLE: Add location button + options ───
  return (
    <div className="space-y-2">
      {error && (
        <div className="card p-3 border-l-4 border-orange-400 bg-orange-50 dark:bg-orange-900/10">
          <p className="text-xs text-orange-700 dark:text-orange-300 mb-2">{error}</p>
          <div className="flex gap-2">
            <button onClick={detectGPS} className="text-[10px] font-bold text-blue-600 flex items-center gap-1"><RefreshCw className="w-3 h-3" /> Retry</button>
            <button onClick={() => setStep('manual')} className="text-[10px] font-bold text-blue-600 flex items-center gap-1"><Edit3 className="w-3 h-3" /> Enter Manually</button>
          </div>
        </div>
      )}
      <div className="card p-3 space-y-2">
        <button onClick={detectGPS} className="w-full flex items-center gap-3 p-3 rounded-xl transition active:scale-[0.98]" style={{background:'var(--surface-dim)'}}>
          <Navigation className="w-5 h-5 text-blue-500 shrink-0" />
          <div className="text-left flex-1">
            <p className="text-sm font-semibold" style={{color:'var(--text-primary)'}}>📍 Use My Location (GPS)</p>
            <p className="text-[10px]" style={{color:'var(--text-muted)'}}>Automatic & verified</p>
          </div>
        </button>
        <button onClick={() => setStep('presets')} className="w-full flex items-center gap-3 p-3 rounded-xl transition active:scale-[0.98]" style={{background:'var(--surface-dim)'}}>
          <MapPin className="w-5 h-5 text-red-400 shrink-0" />
          <div className="text-left flex-1">
            <p className="text-sm font-semibold" style={{color:'var(--text-primary)'}}>🗺️ Select on Map</p>
            <p className="text-[10px]" style={{color:'var(--text-muted)'}}>Choose area manually</p>
          </div>
        </button>
        <button onClick={() => setStep('manual')} className="w-full flex items-center gap-3 p-3 rounded-xl transition active:scale-[0.98]" style={{background:'var(--surface-dim)'}}>
          <Edit3 className="w-5 h-5 text-indigo-500 shrink-0" />
          <div className="text-left flex-1">
            <p className="text-sm font-semibold" style={{color:'var(--text-primary)'}}>✏️ Enter Area Name</p>
            <p className="text-[10px]" style={{color:'var(--text-muted)'}}>Type location manually</p>
          </div>
        </button>
        <p className="text-[10px] text-center flex items-center justify-center gap-1 pt-1" style={{color:'var(--text-muted)'}}>
          <Shield className="w-3 h-3" /> Your exact location is protected 🔒
        </p>
      </div>
    </div>
  );
}
