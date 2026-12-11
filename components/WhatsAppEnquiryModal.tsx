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

      <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl max-h-[92dvh] overflow-y-auto z-10 p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 w-11 h-11 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {whatsappUrl ? (
          <div className="text-center py-4 space-y-5">
            <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-2.5">
              <h3 id="intro-lesson-modal-title" className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Send Your Request on WhatsApp
              </h3>
              <p className="text-slate-700 text-base leading-relaxed">
                Your pre-filled request is ready in WhatsApp. Please send the message there—
                <strong className="text-slate-900">
                  your introductory lesson is not confirmed until our team agrees on a time with you on WhatsApp.
                </strong>
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-4 sm:p-5 text-left text-sm sm:text-base text-slate-800 space-y-1.5">
              <p>
                <span className="font-bold text-slate-900">Programme:</span> {programme}
              </p>
              <p>
                <span className="font-bold text-slate-900">Format:</span> {learningFormat}
              </p>
              <p>
                <span className="font-bold text-slate-900">Grade:</span> {childGrade} · {country}
              </p>
              {saveStatus === 'saved' && (
                <p className="text-sm font-semibold text-emerald-700 pt-1">
                  Request details logged for our admissions team to follow up alongside your WhatsApp message.
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[48px] py-3 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-base inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>Open WhatsApp</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
              <button
                type="button"
                onClick={onClose}
                className="jt-btn-secondary min-h-[48px]"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="pr-12 mb-6">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.12em] text-indigo-700 mb-1.5">
                Free 60-Minute Introductory Lesson
              </p>
              <h3 id="intro-lesson-modal-title" className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                Request Your Child&apos;s Free Lesson on WhatsApp
              </h3>
              <p className="text-slate-600 text-sm sm:text-base mt-2 leading-relaxed">
                Share a few quick details below. We will open WhatsApp with your pre-filled message so you can agree on a time in your timezone.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="intro-parent-name" className="block text-sm font-bold text-slate-800 mb-1.5">
                    Parent / Guardian Name *
                  </label>
                  <input
                    id="intro-parent-name"
                    type="text"
                    required
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="e.g. Sarah Johnson"
                    className="jt-input"
                  />
                </div>
                <div>
                  <label htmlFor="intro-parent-email" className="block text-sm font-bold text-slate-800 mb-1.5">
                    Email (Optional)
                  </label>
                  <input
                    id="intro-parent-email"
                    type="email"
                    value={parentEmail}
                    onChange={(e) => setParentEmail(e.target.value)}
                    placeholder="parent@example.com"
                    className="jt-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="intro-country" className="block text-sm font-bold text-slate-800 mb-1.5">
                    Country *
                  </label>
                  <select
                    id="intro-country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="jt-input cursor-pointer"
                  >
                    {TARGET_COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="intro-grade" className="block text-sm font-bold text-slate-800 mb-1.5">
                    Child&apos;s Grade *
                  </label>
                  <select
                    id="intro-grade"
                    value={childGrade}
                    onChange={(e) => setChildGrade(e.target.value)}
                    className="jt-input cursor-pointer"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="intro-programme" className="block text-sm font-bold text-slate-800 mb-1.5">
                    Programme of Interest *
                  </label>
                  <select
                    id="intro-programme"
                    value={programme}
                    onChange={(e) => setProgramme(e.target.value)}
                    className="jt-input cursor-pointer"
                  >
                    {PROGRAMME_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="intro-format" className="block text-sm font-bold text-slate-800 mb-1.5">
                    Learning Format *
                  </label>
                  <select
                    id="intro-format"
                    value={learningFormat}
                    onChange={(e) => setLearningFormat(e.target.value as LearningFormat)}
                    className="jt-input cursor-pointer"
                  >
                    <option value="One-on-One Tutoring">One-on-One Tutoring</option>
                    <option value="Small-Group Tutoring (3–5 students)">Small-Group Tutoring (3–5 students)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="intro-objectives" className="block text-sm font-bold text-slate-800 mb-1.5">
                  Learning Goals (Optional)
                </label>
                <textarea
                  id="intro-objectives"
                  rows={2}
                  value={objectives}
                  onChange={(e) => setObjectives(e.target.value)}
                  placeholder="E.g. Build confidence in Grade 5 algebra or start Python coding..."
                  className="jt-input resize-none"
                />
              </div>

              {validationError && (
                <div
                  role="alert"
                  className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-semibold"
                >
                  {validationError}
                </div>
              )}

              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                <Clock className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
                <span>
                  Our team coordinates times personally across UK, European, US, and Canadian timezones. Clicking below opens WhatsApp—your session is confirmed once we reply with an agreed time.
                </span>
              </div>

              <button
                type="submit"
                className="w-full min-h-[50px] py-3.5 px-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-base inline-flex items-center justify-center gap-2.5 transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>Continue to WhatsApp</span>
              </button>

              <p className="flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-500 pt-1 text-center">
                <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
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
