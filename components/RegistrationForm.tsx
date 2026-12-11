import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { sendRegistrationEmail } from '../services/emailService';
import { BRANDING, CONTACT, TARGET_COUNTRIES, GRADE_OPTIONS, normalizeWhatsappNumber } from '../constants';
import { trackEvent } from '../services/analytics';
import { Phone, Mail, CheckCircle2, ArrowRight } from 'lucide-react';

const SUBJECT_PRICES: Record<string, number> = {
  'Reading & Writing (Ages 4-8)': 100,
  'English (Grades 3-9)': 100,
  'Math (Grades 3-9)': 100,
  'Yoruba Language': 70,
  'Igbo Language': 70,
  'Mathematics': 120,
  'Physics': 120,
  'Chemistry': 120,
  'Biology': 100,
  'Coding': 120,
};

const SUBJECT_OLD_PRICES: Record<string, number> = {
  'Reading & Writing (Ages 4-8)': 130,
  'English (Grades 3-9)': 130,
  'Math (Grades 3-9)': 130,
  'Yoruba Language': 100,
  'Igbo Language': 100,
  'Mathematics': 150,
  'Physics': 150,
  'Chemistry': 150,
  'Biology': 120,
  'Coding': 150,
};

const SUBJECT_DISPLAY_META: Record<string, { label: string; gradeBand?: string }> = {
  'Reading & Writing (Ages 4-8)': { label: 'Early Literacy (Ages 4–8)', gradeBand: 'Ages 4–8 (Pre-K – Grade 2)' },
  'English (Grades 3-9)': { label: 'English (Grades 1–9)', gradeBand: 'Grades 1–9' },
  'Math (Grades 3-9)': { label: 'Math (Grades 1–9)', gradeBand: 'Grades 1–9' },
  'Yoruba Language': { label: 'Yoruba Language', gradeBand: 'Grades 1–12 & Early Literacy (Ages 4–8)' },
  'Igbo Language': { label: 'Igbo Language', gradeBand: 'Grades 1–12 & Early Literacy (Ages 4–8)' },
  'Mathematics': { label: 'Advanced Mathematics', gradeBand: 'Grades 10–12' },
  'Physics': { label: 'Physics', gradeBand: 'Grades 10–12' },
  'Chemistry': { label: 'Chemistry', gradeBand: 'Grades 10–12' },
  'Biology': { label: 'Biology' },
  'Coding': { label: 'Coding / Comp. Sci', gradeBand: 'Grades 1–12' },
};

const getPrice = (sub: string) => SUBJECT_PRICES[sub] || 120;
const getOldPrice = (sub: string) => SUBJECT_OLD_PRICES[sub] || 150;
const getDisplayMeta = (sub: string): { label: string; gradeBand?: string } =>
  SUBJECT_DISPLAY_META[sub] || { label: sub };
const calculateTotal = (subjects: string[]) => subjects.reduce((sum, sub) => sum + getPrice(sub), 0);

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
const isValidPhone = (phone: string, selectedCountry: string) => {
  const trimmed = phone.trim();
  const normalized = normalizeWhatsappNumber(trimmed, selectedCountry);
  if (!normalized || normalized.startsWith('0')) return false;
  if (trimmed.startsWith('+') || trimmed.startsWith('00')) {
    return normalized.length >= 10;
  }
  return (
    selectedCountry === 'Nigeria' ||
    selectedCountry === 'United Kingdom' ||
    selectedCountry === 'United States' ||
    selectedCountry === 'Canada' ||
    selectedCountry === 'Germany' ||
    selectedCountry === 'France' ||
    selectedCountry === 'Netherlands' ||
    selectedCountry === 'Ireland' ||
    /^0[789][01]\d{8}$/.test(trimmed.replace(/\D/g, ''))
  ) && normalized.length >= 10;
};

const RegistrationForm: React.FC<{ onBack: () => void; initialSubjects?: string[] }> = ({
  onBack,
  initialSubjects,
}) => {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);

  // Parent & Student Form State
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentWhatsapp, setParentWhatsapp] = useState('');
  const [country, setCountry] = useState('United Kingdom');
  const [studentName, setStudentName] = useState('');
  const [grade, setGrade] = useState('Grade 7');
  const [schoolName, setSchoolName] = useState('');
  const [characterFocus, setCharacterFocus] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(initialSubjects || []);

  useEffect(() => {
    if (initialSubjects && initialSubjects.length > 0) {
      setSelectedSubjects(initialSubjects);
    }
  }, [initialSubjects]);

  const toggleSubject = (sub: string) => {
    setSelectedSubjects(prev =>
      prev.includes(sub) ? prev.filter(s => s !== sub) : [...prev, sub]
    );
  };

  const handleStepOneNext = () => {
    if (!parentName.trim()) {
      setStepError('Please enter the parent or guardian full name.');
      return;
    }
    if (!isValidEmail(parentEmail)) {
      setStepError('Please enter a valid parent email address.');
      return;
    }
    if (!isValidPhone(parentWhatsapp, country)) {
      setStepError('Please enter a valid WhatsApp number with country code (e.g. +44 7700 900077, +49 151 23456789, or +1 555 234 5678).');
      return;
    }
    if (!studentName.trim() || !schoolName.trim()) {
      setStepError("Please enter the student's name and school name.");
      return;
    }
    setStepError(null);
    setStep(2);
  };

  const nextStep = () => {
    setStepError(null);
    setStep(s => s + 1);
  };
  const prevStep = () => {
    setStepError(null);
    setStep(s => s - 1);
  };

  const handleSubmit = async () => {
    if (!supabase) {
      setError('Supabase is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment variables.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const totalFee = calculateTotal(selectedSubjects);
    const normalizedDigits = normalizeWhatsappNumber(parentWhatsapp, country);
    const cleanedWhatsapp =
      normalizedDigits && !normalizedDigits.startsWith('0')
        ? `+${normalizedDigits}`
        : parentWhatsapp.trim();

    try {
      const { error: dbError } = await supabase
        .from('registrations')
        .insert([
          {
            parent_name: parentName.trim(),
            parent_email: parentEmail.trim(),
            parent_whatsapp: cleanedWhatsapp,
            country,
            student_name: studentName.trim(),
            grade,
            school_name: schoolName.trim(),
            subjects: selectedSubjects,
            character_focus: characterFocus.trim(),
            total_monthly_fee: totalFee,
            payment_status: 'Pending',
          }
        ]);

      if (dbError) throw dbError;

      // Send immediate notification email
      await sendRegistrationEmail({
        parentName: parentName.trim(),
        parentEmail: parentEmail.trim(),
        parentWhatsapp: cleanedWhatsapp,
        country,
        studentName: studentName.trim(),
        grade,
        schoolName: schoolName.trim(),
        subjects: selectedSubjects,
        characterFocus: characterFocus.trim(),
        totalFee,
      });

      trackEvent('registration_submit', {
        subject_count: selectedSubjects.length,
        total_fee: totalFee,
        country,
      });
      setSubmitted(true);
    } catch (err: any) {
      console.error('Error saving registration:', err);
      setError(err.message || 'Failed to submit registration. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const buildWhatsappSummaryUrl = () => {
    const totalFee = calculateTotal(selectedSubjects);
    const message = [
      `Hello ${BRANDING.fullName}, I just submitted an enrollment registration:`,
      ``,
      `Parent: ${parentName.trim()}`,
      `Country: ${country}`,
      `Email: ${parentEmail.trim()}`,
      `WhatsApp: ${parentWhatsapp.trim()}`,
      `Student: ${studentName.trim()} (${grade})`,
      `School: ${schoolName.trim()}`,
      `Subjects: ${selectedSubjects.join(', ')}`,
      `Estimated Monthly Tuition: $${totalFee}/month`,
      ``,
      `Please share payment instructions and available schedule options.`,
    ].join('\n');

    return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  if (submitted) {
    const totalFee = calculateTotal(selectedSubjects);
    return (
      <div className="max-w-2xl mx-auto bg-white p-10 sm:p-16 rounded-[3.5rem] shadow-2xl shadow-indigo-100/50 text-center animate-in zoom-in duration-500 border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-400 to-teal-500"></div>
        <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner border border-emerald-100">
          <CheckCircle2 className="w-12 h-12 text-emerald-500" />
        </div>
        <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-5 tracking-tight">Registration Received!</h2>
        <p className="text-lg text-slate-700 font-medium mb-8 leading-relaxed max-w-lg mx-auto">
          Thank you, <span className="font-bold text-slate-900">{parentName}</span>! We have registered{' '}
          <span className="font-bold text-slate-900">{studentName}</span> with an estimated monthly tuition of{' '}
          <span className="text-indigo-700 font-extrabold bg-indigo-50 px-3 py-1 rounded-lg mx-1">${totalFee}/mo</span>.
        </p>

        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-8 text-left space-y-4 mb-10">
          <p className="text-base font-black uppercase tracking-wider text-indigo-700">What Happens Next</p>
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-indigo-600 shrink-0 mt-1" />
            <p className="text-lg text-slate-700 font-medium leading-relaxed">
              Our Academic Director has been notified immediately and will send payment instructions and enrollment details to <strong className="text-slate-900">{parentEmail}</strong>.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-emerald-600 shrink-0 mt-1" />
            <p className="text-lg text-slate-700 font-medium leading-relaxed">
              We will also contact you on WhatsApp (<strong className="text-slate-900">{parentWhatsapp}</strong>) to finalize your preferred schedule and complete tuition payment before assigning your child's tutor.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <a
            href={buildWhatsappSummaryUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-5 bg-[#25D366] text-white rounded-2xl font-extrabold uppercase tracking-wider text-lg shadow-xl shadow-emerald-200 hover:bg-[#20bd5a] hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-3"
          >
            <Phone className="w-5 h-5 fill-current" />
            <span>Message Us on WhatsApp Now</span>
          </a>
          <button
            onClick={onBack}
            className="w-full py-5 bg-slate-900 text-white rounded-2xl font-extrabold uppercase tracking-wider text-lg shadow-xl hover:bg-indigo-600 hover:-translate-y-1 transition-all duration-300"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 pt-32 pb-12 sm:pt-40">
      <div className="mb-16">
        <button
          onClick={onBack}
          className="group flex items-center text-indigo-700 font-bold text-base uppercase tracking-wider mb-10 hover:text-indigo-900 transition-colors"
        >
          <svg className="w-5 h-5 mr-3 group-hover:-translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
          Back
        </button>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <h1 className="text-5xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.1]">Student <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-600">Registration</span></h1>
          <span className="text-base font-bold text-indigo-700 uppercase tracking-wider bg-indigo-50 border border-indigo-200 px-5 py-2 rounded-full self-start sm:self-auto">Step {step} of 4</span>
        </div>
        {/* Progress Bar */}
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
          <div
            className="bg-indigo-600 h-full transition-all duration-700 ease-out"
            style={{ width: `${(step / 4) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-white p-8 sm:p-12 md:p-16 rounded-[3.5rem] border border-slate-100 shadow-2xl shadow-slate-200/40 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/50 rounded-full blur-3xl pointer-events-none"></div>

        {step === 1 && (
          <div className="space-y-10 animate-in slide-in-from-right-8 duration-500 relative z-10">
            <div>
              <h3 className="text-3xl font-extrabold text-slate-900 mb-3 tracking-tight">Parent & Student Details</h3>
              <p className="text-lg sm:text-xl text-slate-700 font-medium">Enter your contact details so we can send payment instructions and schedule options.</p>
              {selectedSubjects.length > 0 && (
                <div className="mt-5 p-4 bg-indigo-50 border border-indigo-200 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">Selected Programme</p>
                    <p className="text-base sm:text-lg font-extrabold text-slate-900">
                      {selectedSubjects.map((s) => getDisplayMeta(s).label).join(', ')}
                    </p>
                  </div>
                  <span className="text-lg font-black text-indigo-700 tabular-nums">
                    ${calculateTotal(selectedSubjects)}/mo
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-base font-bold text-slate-800 ml-1 block">Parent / Guardian Name</label>
                <input
                  type="text"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  className="w-full px-6 py-4 rounded-2xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all font-medium text-base sm:text-lg text-slate-900 placeholder-slate-500"
                  placeholder="Sarah Johnson"
                />
              </div>
              <div className="space-y-3">
                <label className="text-base font-bold text-slate-800 ml-1 block">Parent Email Address</label>
                <input
                  type="email"
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  className="w-full px-6 py-4 rounded-2xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all font-medium text-base sm:text-lg text-slate-900 placeholder-slate-500"
                  placeholder="parent@example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-base font-bold text-slate-800 ml-1 block">WhatsApp Number (with Country Code)</label>
                <input
                  type="tel"
                  value={parentWhatsapp}
                  onChange={(e) => setParentWhatsapp(e.target.value)}
                  className="w-full px-6 py-4 rounded-2xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all font-medium text-base sm:text-lg text-slate-900 placeholder-slate-500"
                  placeholder="+44 7700 900077 / +49 151 23456789 / +1 555 234 5678"
                />
              </div>
              <div className="space-y-3">
                <label className="text-base font-bold text-slate-800 ml-1 block">Country / Region</label>
                <div className="relative">
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-6 py-4 rounded-2xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all font-medium text-base sm:text-lg text-slate-900 appearance-none cursor-pointer"
                  >
                    {TARGET_COUNTRIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-6 pointer-events-none text-slate-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-base font-bold text-slate-800 ml-1 block">Student Full Name</label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full px-6 py-4 rounded-2xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all font-medium text-base sm:text-lg text-slate-900 placeholder-slate-500"
                  placeholder="Jane Doe"
                />
              </div>
              <div className="space-y-3">
                <label className="text-base font-bold text-slate-800 ml-1 block">Current Grade</label>
                <div className="relative">
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full px-6 py-4 rounded-2xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all font-medium text-base sm:text-lg text-slate-900 appearance-none cursor-pointer"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-6 pointer-events-none text-slate-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-base font-bold text-slate-800 ml-1 block">School Name</label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full px-6 py-4 rounded-2xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all font-medium text-base sm:text-lg text-slate-900 placeholder-slate-500"
                placeholder="Lakeside Secondary School"
              />
              <p className="text-base text-slate-600 font-medium mt-2 ml-1">We align tutoring with your child's school curriculum and time zone.</p>
            </div>

            {stepError && (
              <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 text-base font-medium">
                {stepError}
              </div>
            )}

            <div className="pt-4">
              <button
                onClick={handleStepOneNext}
                className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-extrabold uppercase tracking-wider text-lg shadow-xl shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center group"
              >
                Continue to Academic Profile
                <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-10 animate-in slide-in-from-right-8 duration-500 relative z-10">
            <div>
              <h3 className="text-3xl font-extrabold text-slate-900 mb-3 tracking-tight">Academic Profile</h3>
              <p className="text-lg sm:text-xl text-slate-700 font-medium">Which subjects need reinforcement? <span className="text-indigo-700 font-bold">(Starting at $70/subject)</span></p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {['Reading & Writing (Ages 4-8)', 'English (Grades 3-9)', 'Math (Grades 3-9)', 'Yoruba Language', 'Igbo Language', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Coding'].map(sub => {
                const meta = getDisplayMeta(sub);
                return (
                <label key={sub} className={`flex items-center p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${selectedSubjects.includes(sub) ? 'bg-indigo-50 border-indigo-600 shadow-md' : 'bg-slate-50 border-slate-200/70 hover:border-indigo-200 hover:bg-white'}`}>
                  <input type="checkbox" className="hidden" checked={selectedSubjects.includes(sub)} onChange={() => toggleSubject(sub)} />
                  <div className={`w-6 h-6 rounded-md flex items-center justify-center mr-4 shrink-0 transition-colors ${selectedSubjects.includes(sub) ? 'bg-indigo-600 text-white' : 'bg-white border-2 border-slate-400'}`}>
                    {selectedSubjects.includes(sub) && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
                  </div>
                  <div className="flex flex-col w-full">
                    <div className="flex justify-between items-center gap-2 w-full">
                      <span className={`font-bold text-lg ${selectedSubjects.includes(sub) ? 'text-indigo-950' : 'text-slate-800'}`}>{meta.label}</span>
                      {getOldPrice(sub) > getPrice(sub) && (
                        <span className="text-sm bg-red-100 text-red-700 px-3 py-0.5 rounded-full font-bold shrink-0">SAVE ${(getOldPrice(sub) - getPrice(sub))}</span>
                      )}
                    </div>
                    {meta.gradeBand && (
                      <span className="text-base font-medium text-slate-600 mt-0.5">{meta.gradeBand}</span>
                    )}
                    <div className="flex items-center space-x-2 mt-1.5">
                      <span className="text-lg font-black text-indigo-700">${getPrice(sub)}<span className="text-base text-indigo-600 font-bold">/mo</span></span>
                      {getOldPrice(sub) > getPrice(sub) && (
                        <span className="text-base font-bold text-slate-500 line-through decoration-2">${getOldPrice(sub)}</span>
                      )}
                    </div>
                  </div>
                </label>
                );
              })}
            </div>
            <div className="flex gap-4 pt-6">
              <button onClick={prevStep} className="flex-1 py-5 bg-slate-100 text-slate-700 rounded-2xl font-extrabold uppercase tracking-wider text-lg hover:bg-slate-200 transition-colors">Back</button>
              <button
                onClick={nextStep}
                disabled={selectedSubjects.length === 0}
                className="flex-[2] py-5 bg-indigo-600 text-white rounded-2xl font-extrabold uppercase tracking-wider text-lg shadow-xl shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:hover:translate-y-0 disabled:shadow-none flex items-center justify-center group"
              >
                Character & Values
                <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-10 animate-in slide-in-from-right-8 duration-500 relative z-10">
            <div>
              <h3 className="text-3xl font-extrabold text-slate-900 mb-3 tracking-tight">Holistic Development</h3>
              <p className="text-lg sm:text-xl text-slate-700 font-medium">Our mission includes building responsible, disciplined, and confident individuals.</p>
            </div>
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-base font-bold text-slate-800 ml-1 block">Character Focus Areas</label>
                <textarea
                  value={characterFocus}
                  onChange={(e) => setCharacterFocus(e.target.value)}
                  className="w-full px-6 py-5 rounded-2xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all font-medium text-base sm:text-lg text-slate-900 placeholder-slate-500 h-40 resize-none"
                  placeholder="E.g. Building discipline in homework, responsibility, focus, and confidence..."
                ></textarea>
              </div>
              <div className="p-8 bg-indigo-50 rounded-3xl border border-indigo-200/70 flex items-start space-x-5">
                <div className="bg-white p-3 rounded-2xl shadow-sm border border-indigo-100 shrink-0">
                  <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <div>
                  <h4 className="text-indigo-950 font-extrabold text-base uppercase tracking-wider mb-2">Our Core Values</h4>
                  <p className="text-lg text-indigo-900 leading-relaxed font-medium">
                    We prioritize 1-on-1 mentorship (and small peer groups of 3 to 5 students) focused on academic mastery, self-discipline, and strong personal character.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-4 pt-6">
              <button onClick={prevStep} className="flex-1 py-5 bg-slate-100 text-slate-700 rounded-2xl font-extrabold uppercase tracking-wider text-lg hover:bg-slate-200 transition-colors">Back</button>
              <button onClick={nextStep} className="flex-[2] py-5 bg-indigo-600 text-white rounded-2xl font-extrabold uppercase tracking-wider text-lg shadow-xl shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center group">
                Review Enrollment
                <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-10 animate-in slide-in-from-right-8 duration-500 relative z-10">
            <div>
              <h3 className="text-3xl font-extrabold text-slate-900 mb-3 tracking-tight">Enrollment Summary</h3>
              <p className="text-lg sm:text-xl text-slate-700 font-medium">No payment is charged on this page. Submit your registration and we will contact you via WhatsApp and email with payment instructions.</p>
            </div>

            <div className="bg-indigo-50/70 p-6 rounded-2xl border border-indigo-200/70 grid grid-cols-1 sm:grid-cols-2 gap-4 text-base sm:text-lg">
              <div>
                <span className="text-sm sm:text-base font-bold uppercase tracking-wider text-slate-600 block mb-1">Parent / Guardian</span>
                <span className="font-bold text-slate-900">{parentName}</span>
                <span className="block text-slate-700 text-base mt-0.5">{parentEmail} • {parentWhatsapp}</span>
              </div>
              <div>
                <span className="text-sm sm:text-base font-bold uppercase tracking-wider text-slate-600 block mb-1">Student & Region</span>
                <span className="font-bold text-slate-900">{studentName} ({grade})</span>
                <span className="block text-slate-700 text-base mt-0.5">{schoolName} • {country}</span>
              </div>
            </div>

            <div className="bg-slate-50 p-8 sm:p-10 rounded-[2.5rem] border border-slate-200 space-y-6">
              {selectedSubjects.map(sub => {
                const meta = getDisplayMeta(sub);
                return (
                <div key={sub} className="flex justify-between items-center pb-6 border-b border-slate-200 last:border-0 last:pb-0">
                  <div>
                    <p className="font-extrabold text-slate-900 text-lg sm:text-xl mb-1">{meta.label} Tutoring</p>
                    <p className="text-base text-slate-600 font-semibold tracking-wide">
                      {meta.gradeBand ? <>{meta.gradeBand} <span className="mx-2">•</span> </> : null}8 Lessons / Month <span className="mx-2">•</span> 60 Min Each
                    </p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="font-extrabold text-indigo-700 text-xl">${getPrice(sub)}.00</span>
                    {getOldPrice(sub) > getPrice(sub) && (
                      <span className="text-base font-bold text-slate-500 line-through decoration-2">${getOldPrice(sub)}.00</span>
                    )}
                  </div>
                </div>
                );
              })}
              <div className="pt-6 flex justify-between items-center">
                <span className="font-extrabold text-slate-900 text-xl">Estimated Monthly Fee</span>
                <span className="font-black text-indigo-700 text-4xl">${calculateTotal(selectedSubjects)}.00</span>
              </div>
            </div>

            <div className="p-6 bg-slate-900 rounded-2xl text-base sm:text-lg font-medium text-slate-100 leading-relaxed">
              <span className="text-indigo-300 font-bold mr-2">* Note:</span> Classes are held on <strong className="text-white">Google Meet</strong>. Teachers are assigned once the first monthly payment is confirmed via our WhatsApp &amp; email onboarding team. Fees are subject to review based on student challenges.
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 text-base font-medium text-center">
                {error}
              </div>
            )}

            <div className="flex gap-4 pt-6">
              <button disabled={isSubmitting} onClick={prevStep} className="flex-1 py-5 bg-slate-100 text-slate-700 rounded-2xl font-extrabold uppercase tracking-wider text-lg hover:bg-slate-200 transition-colors disabled:opacity-50">Back</button>
              <button disabled={isSubmitting} onClick={handleSubmit} className="flex-[2] py-5 bg-emerald-600 text-white rounded-2xl font-extrabold uppercase tracking-wider text-lg shadow-xl shadow-emerald-200 hover:bg-emerald-700 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center space-x-3 disabled:opacity-50 disabled:hover:translate-y-0 disabled:shadow-none">
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
                <span>{isSubmitting ? 'Submitting...' : 'Submit Registration'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegistrationForm;
