import { create } from 'zustand';

export type Language = 'en' | 'hi';
export type Theme = 'light' | 'dark';

interface UiStore {
  language: Language;
  theme: Theme;
  onboarded: boolean;
  setLanguage: (lang: Language) => void;
  toggleTheme: () => void;
  setOnboarded: (v: boolean) => void;
}

export const useUiStore = create<UiStore>((set) => ({
  language: 'en',
  theme: 'light',
  onboarded: false,
  setLanguage: (lang) => set({ language: lang }),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
  setOnboarded: (v) => set({ onboarded: v }),
}));

export const dict = {
  en: {
    app_name: 'Nyaya Setu',
    home: 'Home',
    track: 'Track',
    community: 'Community',
    admin: 'Admin',
    settings: 'Settings',
    // Home
    hero_title: 'Your Voice Matters',
    hero_subtitle: 'Report issues safely, stay anonymous, see real change.',
    speak_complaint: 'Speak Your Complaint',
    type_complaint: 'Type Instead',
    track_my_complaint: 'Track My Complaint',
    recent_resolved: 'Recently Resolved',
    // Voice
    recording: 'Listening...',
    tap_to_stop: 'Tap to stop',
    record_voice: 'Tap the mic to speak',
    // Submission
    submit_complaint: 'Submit Complaint',
    submit_anon: 'Stay Anonymous',
    anon_badge: '🔒 Identity Protected',
    mark_sensitive: 'Sensitive Issue',
    complaint_success: 'Complaint Submitted!',
    your_id_is: 'Your Complaint ID:',
    category: 'Category',
    summary_label: 'AI Summary',
    // Track
    track_placeholder: 'Enter Complaint ID',
    track_button: 'Track',
    // Community
    verify_button: '👍 I confirm this',
    high_priority: '🔥 High Priority',
    verified_badge: '✅ Community Verified',
    trust_score: 'Trust Score',
    // Admin
    update_status: 'Update Status',
    upload_proof: 'Upload Proof',
    send_update: 'Send Update',
    // Status
    status_received: 'Received',
    status_in_progress: 'In Progress',
    status_resolved: 'Resolved',
    // Settings
    language_label: 'Language',
    theme_label: 'Appearance',
    privacy_label: 'Privacy',
    help_label: 'Help & Tutorial',
    about_label: 'About Nyaya Setu',
    // Misc
    sensitive_info: 'This is marked sensitive — only admins can view details.',
    no_complaints: 'No complaints yet. Your community is safe! 🎉',
    view_trustchain: 'View TrustChain Ledger',
  },
  hi: {
    app_name: 'न्याय सेतु',
    home: 'होम',
    track: 'ट्रैक',
    community: 'समुदाय',
    admin: 'एडमिन',
    settings: 'सेटिंग्स',
    hero_title: 'आपकी आवाज़ मायने रखती है',
    hero_subtitle: 'सुरक्षित रूप से समस्याओं की रिपोर्ट करें, गुमनाम रहें।',
    speak_complaint: 'अपनी शिकायत बोलें',
    type_complaint: 'टाइप करें',
    track_my_complaint: 'शिकायत ट्रैक करें',
    recent_resolved: 'हाल ही में हल किया गया',
    recording: 'सुन रहा है...',
    tap_to_stop: 'रोकने के लिए टैप करें',
    record_voice: 'बोलने के लिए माइक टैप करें',
    submit_complaint: 'शिकायत जमा करें',
    submit_anon: 'गुमनाम रहें',
    anon_badge: '🔒 पहचान सुरक्षित',
    mark_sensitive: 'संवेदनशील मुद्दा',
    complaint_success: 'शिकायत दर्ज!',
    your_id_is: 'शिकायत आईडी:',
    category: 'श्रेणी',
    summary_label: 'AI सारांश',
    track_placeholder: 'शिकायत आईडी दर्ज करें',
    track_button: 'ट्रैक करें',
    verify_button: '👍 मैं इसकी पुष्टि करता/करती हूँ',
    high_priority: '🔥 उच्च प्राथमिकता',
    verified_badge: '✅ समुदाय सत्यापित',
    trust_score: 'विश्वास स्कोर',
    update_status: 'स्थिति अपडेट करें',
    upload_proof: 'प्रमाण अपलोड करें',
    send_update: 'अपडेट भेजें',
    status_received: 'प्राप्त',
    status_in_progress: 'प्रगति में',
    status_resolved: 'हल किया गया',
    language_label: 'भाषा',
    theme_label: 'दिखावट',
    privacy_label: 'गोपनीयता',
    help_label: 'सहायता और ट्यूटोरियल',
    about_label: 'न्याय सेतु के बारे में',
    sensitive_info: 'यह संवेदनशील के रूप में चिह्नित है — केवल एडमिन विवरण देख सकता है।',
    no_complaints: 'अभी तक कोई शिकायत नहीं। आपका समुदाय सुरक्षित है! 🎉',
    view_trustchain: 'ट्रस्टचेन लेजर देखें',
  }
};
