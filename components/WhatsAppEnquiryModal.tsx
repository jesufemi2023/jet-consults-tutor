import React, { useState, useEffect } from 'react';
import { X, Phone, CheckCircle2, Clock, ShieldCheck, ExternalLink } from 'lucide-react';
import { CONTACT, GRADE_OPTIONS, TARGET_COUNTRIES } from '../constants';
import { IntroLessonPrefill, LearningFormat } from '../types';
import { supabase } from '../services/supabase';
import { sendEnquiryEmail } from '../services/emailService';
import { trackEvent } from '../services/analytics';

interface WhatsAppEnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefill?: IntroLessonPrefill | null;
}

const PROGRAMME_OPTIONS = [
  'Coding / Comp. Sci',
  'Math (Grades 1–9)',
  'Advanced Mathematics',
  'English (Grades 1–9)',
  'Physics',
  'Chemistry',
  'Biology',
  'Early Literacy (Ages 4–8)',
  'Yoruba Language',
  'Igbo Language',
] as const;

const WhatsAppEnquiryModal: React.FC<WhatsAppEnquiryModalProps> = ({
  isOpen,
  onClose,
  prefill,
}) => {
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [country, setCountry] = useState<string>('United Kingdom');
  const [childGrade, setChildGrade] = useState<string>('Grade 5');
  const [programme, setProgramme] = useState<string>('Coding / Comp. Sci');
  const [learningFormat, setLearningFormat] = useState<LearningFormat>('One-on-One Tutoring');
  const [objectives, setObjectives] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'skipped'>('idle');

  useEffect(() => {
    if (isOpen) {
      if (prefill?.programme && (PROGRAMME_OPTIONS as readonly string[]).includes(prefill.programme)) {
        setProgramme(prefill.programme);
      }
      if (prefill?.learningFormat) {
        setLearningFormat(prefill.learningFormat);
      }
      if (prefill?.parentName) {
        setParentName(prefill.parentName);
      }
      if (prefill?.parentEmail) {
        setParentEmail(prefill.parentEmail);
      }
      if (prefill?.childGrade && (GRADE_OPTIONS as readonly string[]).includes(prefill.childGrade)) {
        setChildGrade(prefill.childGrade);
      }
      if (prefill?.learningGoals) {
        setObjectives(prefill.learningGoals);
      }
      setValidationError(null);
      setWhatsappUrl(null);
      setSaveStatus('idle');
    }
  }, [isOpen, prefill]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const buildMessageUrl = () => {
    const lines = [
      'Hello Jet Tutor!',
      '',
      'I would like to request a free introductory lesson for my child.',
      '',
      `Parent name: ${parentName.trim()}`,
      ...(parentEmail.trim() ? [`Parent email: ${parentEmail.trim()}`] : []),
      `Country: ${country}`,
      `Child's grade: ${childGrade}`,
      `Programme: ${programme}`,
      `Learning format: ${learningFormat}`,
      ...(objectives.trim() ? [`Learning goals: ${objectives.trim()}`] : []),
      '',
      'Please let me know the available introductory lesson times.',
      '',
      'Thank you.',
    ];

    return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const persistEnquiry = async () => {
    if (!supabase) {
      setSaveStatus('skipped');
      return;
    }

    setSaveStatus('saving');
    try {
      const { error } = await supabase.from('enquiries').insert([
        {
          parent_name: parentName.trim(),
          parent_email: parentEmail.trim() || null,
          country,
          child_grade: childGrade,
          programme,
          learning_format: learningFormat,
          learning_goals: objectives.trim() || null,
          source: 'whatsapp_intro_modal',
          enquiry_status: 'New',
        },
      ]);

      if (error) {
        console.warn('Could not persist enquiry to Supabase:', error.message);
        setSaveStatus('skipped');
        return;
      }

      setSaveStatus('saved');
    } catch (err) {
      console.warn('Enquiry logging skipped:', err);
      setSaveStatus('skipped');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentName.trim()) {
      setValidationError('Please enter your name so our team knows who to address.');
      return;
    }
    if (parentEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parentEmail.trim())) {
      setValidationError('Please enter a valid email address or leave it blank.');
      return;
    }

    setValidationError(null);
    const url = buildMessageUrl();
    setWhatsappUrl(url);
    window.open(url, '_blank', 'noopener,noreferrer');
    trackEvent('intro_enquiry_submit', { programme, learning_format: learningFormat });
    void persistEnquiry();
    void sendEnquiryEmail({
      parentName: parentName.trim(),
      parentEmail: parentEmail.trim() || undefined,
      country,
      childGrade,
      programme,
      learningFormat,
      learningGoals: objectives.trim() || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-lesson-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-[2rem] shadow-2xl border border-slate-100 w-full max-w-xl max-h-[92dvh] overflow-y-auto z-10 p-6 sm:p-10">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 w-10 h-10 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          <X className="w-5 h-5" />
        </button>

        {whatsappUrl ? (
          <div className="text-center py-4 space-y-6">
            <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-3">
              <h3 id="intro-lesson-modal-title" className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Send Your Request on WhatsApp
              </h3>
              <p className="text-slate-700 text-base leading-relaxed">
                Your pre-filled request is ready in WhatsApp. Please send the message there—<strong className="text-slate-900">your introductory lesson is not confirmed until our team agrees on a time with you on WhatsApp.</strong>
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-left text-base sm:text-lg text-slate-800 space-y-2">
              <p><span className="font-bold text-slate-900">Programme:</span> {programme}</p>
              <p><span className="font-bold text-slate-900">Format:</span> {learningFormat}</p>
              <p><span className="font-bold text-slate-900">Grade:</span> {childGrade} · {country}</p>
              {saveStatus === 'saved' && (
                <p className="text-base font-semibold text-emerald-800 pt-1">
                  Request details logged for our admissions team to follow up alongside your WhatsApp message.
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-4 px-6 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-2xl font-bold text-lg uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-500/20 whitespace-nowrap"
              >
                <Phone className="w-5 h-5 fill-current" />
                Open WhatsApp
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={onClose}
                className="py-4 px-6 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl font-bold text-lg transition-colors whitespace-nowrap"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="pr-10 mb-6">
              <p className="text-base font-bold uppercase tracking-wider text-indigo-700 mb-2">
                Free 60-Minute Introductory Lesson
              </p>
              <h3 id="intro-lesson-modal-title" className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                Request Your Child&apos;s Free Lesson on WhatsApp
              </h3>
              <p className="text-slate-700 text-[17px] mt-2 leading-relaxed">
                Share a few quick details below. We will open WhatsApp with your pre-filled message so you can agree on a time in your timezone.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="intro-parent-name" className="block text-base font-bold text-slate-800 mb-1.5">
                    Parent / Guardian Name *
                  </label>
                  <input
                    id="intro-parent-name"
                    type="text"
                    required
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="e.g. Sarah Johnson"
                    className="w-full px-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-slate-900 placeholder:text-slate-500 font-medium text-base sm:text-lg"
                  />
                </div>
                <div>
                  <label htmlFor="intro-parent-email" className="block text-base font-bold text-slate-800 mb-1.5">
                    Email (Optional)
                  </label>
                  <input
                    id="intro-parent-email"
                    type="email"
                    value={parentEmail}
                    onChange={(e) => setParentEmail(e.target.value)}
                    placeholder="parent@example.com"
                    className="w-full px-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-slate-900 placeholder:text-slate-500 font-medium text-base sm:text-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="intro-country" className="block text-base font-bold text-slate-800 mb-1.5">
                    Country *
                  </label>
                  <select
                    id="intro-country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-slate-900 font-medium text-base sm:text-lg cursor-pointer"
                  >
                    {TARGET_COUNTRIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="intro-grade" className="block text-base font-bold text-slate-800 mb-1.5">
                    Child&apos;s Grade *
                  </label>
                  <select
                    id="intro-grade"
                    value={childGrade}
                    onChange={(e) => setChildGrade(e.target.value)}
                    className="w-full px-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-slate-900 font-medium text-base sm:text-lg cursor-pointer"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="intro-programme" className="block text-base font-bold text-slate-800 mb-1.5">
                    Programme of Interest *
                  </label>
                  <select
                    id="intro-programme"
                    value={programme}
                    onChange={(e) => setProgramme(e.target.value)}
                    className="w-full px-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-slate-900 font-medium text-base sm:text-lg cursor-pointer"
                  >
                    {PROGRAMME_OPTIONS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="intro-format" className="block text-base font-bold text-slate-800 mb-1.5">
                    Learning Format *
                  </label>
                  <select
                    id="intro-format"
                    value={learningFormat}
                    onChange={(e) => setLearningFormat(e.target.value as LearningFormat)}
                    className="w-full px-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-slate-900 font-medium text-base sm:text-lg cursor-pointer"
                  >
                    <option value="One-on-One Tutoring">One-on-One Tutoring</option>
                    <option value="Small-Group Tutoring (3–5 students)">Small-Group Tutoring (3–5 students)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="intro-objectives" className="block text-base font-bold text-slate-800 mb-1.5">
                  Learning Goals (Optional)
                </label>
                <textarea
                  id="intro-objectives"
                  rows={2}
                  value={objectives}
                  onChange={(e) => setObjectives(e.target.value)}
                  placeholder="E.g. Build confidence in Grade 5 algebra or start Python coding..."
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-slate-900 placeholder:text-slate-500 font-medium text-base sm:text-lg resize-none"
                />
              </div>

              {validationError && (
                <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-base font-medium">
                  {validationError}
                </div>
              )}

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start gap-3 text-base text-slate-700 leading-relaxed">
                <Clock className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <span>
                  Our team coordinates times personally across UK, European, US, and Canadian timezones. Clicking below opens WhatsApp—your session is confirmed once we reply with an agreed time.
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-4 px-6 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-2xl font-extrabold text-lg uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-500/20 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <Phone className="w-5 h-5 fill-current" />
                <span>Continue to WhatsApp</span>
              </button>

              <p className="flex items-center justify-center gap-2 text-base text-slate-600 pt-1 text-center">
                <ShieldCheck className="w-5 h-5 text-slate-500 shrink-0" />
                <span>No child full name or payment card required to request your free lesson.</span>
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default WhatsAppEnquiryModal;
