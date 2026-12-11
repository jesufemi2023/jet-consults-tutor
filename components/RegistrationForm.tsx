import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { sendRegistrationEmail } from '../services/emailService';
import { BRANDING, CONTACT, TARGET_COUNTRIES, GRADE_OPTIONS, normalizeWhatsappNumber } from '../constants';
import { trackEvent } from '../services/analytics';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Info, Mail, Phone } from 'lucide-react';
import SectionHeader from './ui/SectionHeader';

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

const STEP_LABELS = ['Details', 'Subjects', 'Values', 'Summary'];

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
    (selectedCountry === 'Nigeria' ||
      selectedCountry === 'United Kingdom' ||
      selectedCountry === 'United States' ||
      selectedCountry === 'Canada' ||
      selectedCountry === 'Germany' ||
      selectedCountry === 'France' ||
      selectedCountry === 'Netherlands' ||
      selectedCountry === 'Ireland' ||
      /^0[789][01]\d{8}$/.test(trimmed.replace(/\D/g, ''))) &&
    normalized.length >= 10
  );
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
    setSelectedSubjects((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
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
      setStepError(
        'Please enter a valid WhatsApp number with country code (e.g. +44 7700 900077, +49 151 23456789, or +1 555 234 5678).'
      );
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
    setStep((s) => s + 1);
  };
  const prevStep = () => {
    setStepError(null);
    setStep((s) => s - 1);
  };

  const handleSubmit = async () => {
    if (!supabase) {
      setError(
        'Supabase is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment variables.'
      );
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
      const { error: dbError } = await supabase.from('registrations').insert([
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
        },
      ]);

      if (dbError) throw dbError;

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
      <div className="max-w-2xl mx-auto px-4 pt-20 sm:pt-24 pb-12">
        <div className="bg-white p-7 sm:p-12 rounded-2xl sm:rounded-3xl border border-slate-200/90 text-center animate-in fade-in zoom-in-95">
          <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">
            Registration Received
          </h1>
          <p className="text-base sm:text-lg text-slate-700 font-medium mb-8 leading-relaxed max-w-lg mx-auto">
            Thank you, <span className="font-bold text-slate-900">{parentName}</span>. We have registered{' '}
            <span className="font-bold text-slate-900">{studentName}</span> with an estimated monthly tuition of{' '}
            <span className="text-indigo-700 font-extrabold tabular-nums">${totalFee}/month</span>.
          </p>

          <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-6 text-left space-y-4 mb-8">
            <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.12em] text-indigo-700">
              What Happens Next
            </p>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-indigo-700 shrink-0 mt-0.5" />
              <p className="text-base text-slate-700 font-medium leading-relaxed">
                Our Academic Director has been notified immediately and will send payment instructions and enrollment details to{' '}
                <strong className="text-slate-900">{parentEmail}</strong>.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <p className="text-base text-slate-700 font-medium leading-relaxed">
                We will also contact you on WhatsApp (<strong className="text-slate-900">{parentWhatsapp}</strong>) to finalize your preferred schedule and complete tuition payment before assigning your child&apos;s tutor.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={buildWhatsappSummaryUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[50px] py-3.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-base transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span>Message Us on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={onBack}
              className="flex-1 jt-btn-dark min-h-[50px]"
            >
              Return to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-20 pb-12 sm:pt-24">
      {/* Header & Progress */}
      <div className="mb-8 sm:mb-10">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-bold text-indigo-700 hover:text-indigo-900 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <SectionHeader
            as="h1"
            kicker={`Enrollment · ${BRANDING.fullName}`}
            title="Student Registration"
          />
          <p className="text-sm font-bold text-indigo-700 tabular-nums shrink-0">
            Step {step} of 4 · {STEP_LABELS[step - 1]}
          </p>
        </div>

        {/* Step Indicator & Bar */}
        <div className="space-y-2.5">
          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              className="bg-indigo-700 h-full transition-all duration-300 ease-out"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
          <div className="grid grid-cols-4 gap-2 text-xs sm:text-sm font-semibold">
            {STEP_LABELS.map((label, idx) => {
              const stepNum = idx + 1;
              const isCurrent = step === stepNum;
              const isDone = step > stepNum;
              return (
                <div
                  key={label}
                  className={`tabular-nums ${
                    isCurrent
                      ? 'text-indigo-700 font-bold'
                      : isDone
                      ? 'text-slate-700'
                      : 'text-slate-400'
                  }`}
                >
                  0{stepNum}. {label}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Form Card */}
      <div className="bg-white p-6 sm:p-10 rounded-2xl sm:rounded-3xl border border-slate-200/90">
        {step === 1 && (
          <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1.5 tracking-tight">
                Parent &amp; Student Details
              </h2>
              <p className="text-base text-slate-600 font-medium">
                Enter your contact details so we can send payment instructions and schedule options.
              </p>

              {selectedSubjects.length > 0 && (
                <div className="mt-5 px-5 py-4 bg-indigo-50/70 border border-indigo-200/80 rounded-xl flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                      Selected Programme
                    </p>
                    <p className="text-base font-bold text-slate-900 mt-0.5">
                      {selectedSubjects.map((s) => getDisplayMeta(s).label).join(', ')}
                    </p>
                  </div>
                  <span className="text-lg font-extrabold text-indigo-700 tabular-nums">
                    ${calculateTotal(selectedSubjects)}/mo
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label htmlFor="reg-parent-name" className="block text-sm font-bold text-slate-800 mb-1.5">
                  Parent / Guardian Name *
                </label>
                <input
                  id="reg-parent-name"
                  type="text"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  className="jt-input"
                  placeholder="Sarah Johnson"
                />
              </div>
              <div>
                <label htmlFor="reg-parent-email" className="block text-sm font-bold text-slate-800 mb-1.5">
                  Parent Email Address *
                </label>
                <input
                  id="reg-parent-email"
                  type="email"
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  className="jt-input"
                  placeholder="parent@example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label htmlFor="reg-parent-whatsapp" className="block text-sm font-bold text-slate-800 mb-1.5">
                  WhatsApp Number (with Country Code) *
                </label>
                <input
                  id="reg-parent-whatsapp"
                  type="tel"
                  value={parentWhatsapp}
                  onChange={(e) => setParentWhatsapp(e.target.value)}
                  className="jt-input"
                  placeholder="+44 7700 900077 / +49 151 23456789 / +1 555 234 5678"
                />
              </div>
              <div>
                <label htmlFor="reg-country" className="block text-sm font-bold text-slate-800 mb-1.5">
                  Country / Region *
                </label>
                <select
                  id="reg-country"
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
            </div>

            <div className="pt-5 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label htmlFor="reg-student-name" className="block text-sm font-bold text-slate-800 mb-1.5">
                  Student Full Name *
                </label>
                <input
                  id="reg-student-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="jt-input"
                  placeholder="Jane Doe"
                />
              </div>
              <div>
                <label htmlFor="reg-grade" className="block text-sm font-bold text-slate-800 mb-1.5">
                  Current Grade *
                </label>
                <select
                  id="reg-grade"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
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

            <div>
              <label htmlFor="reg-school" className="block text-sm font-bold text-slate-800 mb-1.5">
                School Name *
              </label>
              <input
                id="reg-school"
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="jt-input"
                placeholder="Lakeside Secondary School"
              />
              <p className="text-sm text-slate-500 font-medium mt-1.5">
                We align tutoring with your child&apos;s school curriculum and timezone.
              </p>
            </div>

            {stepError && (
              <div
                role="alert"
                className="p-3.5 bg-red-50 text-red-700 rounded-xl border border-red-200 text-sm font-semibold"
              >
                {stepError}
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={handleStepOneNext}
                className="jt-btn-primary w-full min-h-[50px]"
              >
                <span>Continue to Academic Profile</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-7 animate-in slide-in-from-right-8 duration-300">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1.5 tracking-tight">
                Academic Profile
              </h2>
              <p className="text-base text-slate-600 font-medium">
                Select one or more subjects for monthly tutoring.{' '}
                <span className="text-indigo-700 font-bold">(Starting at $70/subject)</span>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                'Reading & Writing (Ages 4-8)',
                'English (Grades 3-9)',
                'Math (Grades 3-9)',
                'Yoruba Language',
                'Igbo Language',
                'Mathematics',
                'Physics',
                'Chemistry',
                'Biology',
                'Coding',
              ].map((sub) => {
                const meta = getDisplayMeta(sub);
                const isSelected = selectedSubjects.includes(sub);
                const savings = getOldPrice(sub) - getPrice(sub);

                return (
                  <label
                    key={sub}
                    className={`flex items-start p-4 sm:p-5 rounded-2xl border cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-indigo-600 ${
                      isSelected
                        ? 'bg-indigo-50/70 border-indigo-600'
                        : 'bg-slate-50 border-slate-200/90 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={isSelected}
                      onChange={() => toggleSubject(sub)}
                    />
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center mr-3.5 mt-0.5 shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-indigo-700 text-white'
                          : 'bg-white border-2 border-slate-400'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <div className="flex flex-col w-full min-w-0">
                      <div className="flex items-baseline justify-between gap-2 w-full">
                        <span
                          className={`font-bold text-base leading-snug ${
                            isSelected ? 'text-indigo-950' : 'text-slate-900'
                          }`}
                        >
                          {meta.label}
                        </span>
                        {savings > 0 && (
                          <span className="text-xs font-bold text-emerald-700 shrink-0 tabular-nums">
                            Save ${savings}
                          </span>
                        )}
                      </div>
                      {meta.gradeBand && (
                        <span className="text-sm font-medium text-slate-600 mt-0.5">
                          {meta.gradeBand}
                        </span>
                      )}
                      <div className="flex items-baseline gap-2 mt-1.5 tabular-nums">
                        <span className="text-base font-extrabold text-indigo-700">
                          ${getPrice(sub)}
                          <span className="text-sm font-bold text-indigo-600">/mo</span>
                        </span>
                        {getOldPrice(sub) > getPrice(sub) && (
                          <span className="text-sm font-semibold text-slate-400 line-through">
                            ${getOldPrice(sub)}
                          </span>
                        )}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={prevStep}
                className="jt-btn-secondary sm:flex-1 min-h-[50px]"
              >
                Back
              </button>
              <button
                type="button"
                onClick={nextStep}
                disabled={selectedSubjects.length === 0}
                className="jt-btn-primary sm:flex-[2] min-h-[50px] disabled:opacity-50"
              >
                <span>Continue to Character &amp; Values</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1.5 tracking-tight">
                Holistic Development
              </h2>
              <p className="text-base text-slate-600 font-medium">
                Our mission includes building responsible, disciplined, and confident individuals.
              </p>
            </div>

            <div>
              <label htmlFor="reg-character-focus" className="block text-sm font-bold text-slate-800 mb-1.5">
                Character Focus Areas (Optional)
              </label>
              <textarea
                id="reg-character-focus"
                value={characterFocus}
                onChange={(e) => setCharacterFocus(e.target.value)}
                className="jt-input h-36 resize-none"
                placeholder="E.g. Building discipline in homework, responsibility, focus, and confidence..."
              />
            </div>

            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/90 flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                <Info className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-1">
                  Our Core Values
                </h3>
                <p className="text-base text-slate-700 leading-relaxed font-medium">
                  We prioritize 1-on-1 mentorship (and small peer groups of 3 to 5 students) focused on academic mastery, self-discipline, and strong personal character.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={prevStep}
                className="jt-btn-secondary sm:flex-1 min-h-[50px]"
              >
                Back
              </button>
              <button
                type="button"
                onClick={nextStep}
                className="jt-btn-primary sm:flex-[2] min-h-[50px]"
              >
                <span>Review Enrollment</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1.5 tracking-tight">
                Enrollment Summary
              </h2>
              <p className="text-base text-slate-600 font-medium">
                No payment is charged on this page. Submit your registration and we will contact you via WhatsApp and email with payment instructions.
              </p>
            </div>

            <div className="bg-indigo-50/60 p-5 rounded-2xl border border-indigo-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm sm:text-base">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Parent / Guardian
                </span>
                <span className="font-bold text-slate-900">{parentName}</span>
                <span className="block text-slate-700 text-sm mt-0.5 break-all">
                  {parentEmail} · {parentWhatsapp}
                </span>
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Student &amp; Region
                </span>
                <span className="font-bold text-slate-900">
                  {studentName} ({grade})
                </span>
                <span className="block text-slate-700 text-sm mt-0.5">
                  {schoolName} · {country}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 p-6 sm:p-7 rounded-2xl border border-slate-200/90 divide-y divide-slate-200/80">
              {selectedSubjects.map((sub) => {
                const meta = getDisplayMeta(sub);
                return (
                  <div key={sub} className="flex justify-between items-center py-4 first:pt-0 gap-4">
                    <div>
                      <p className="font-bold text-slate-900 text-base sm:text-lg">
                        {meta.label} Tutoring
                      </p>
                      <p className="text-sm text-slate-600 font-medium mt-0.5">
                        {meta.gradeBand ? (
                          <>
                            {meta.gradeBand} <span className="mx-1.5 text-slate-400">·</span>
                          </>
                        ) : null}
                        8 Lessons / Month <span className="mx-1.5 text-slate-400">·</span> 60 Min Each
                      </p>
                    </div>
                    <div className="flex flex-col items-end tabular-nums shrink-0">
                      <span className="font-extrabold text-indigo-700 text-lg">
                        ${getPrice(sub)}.00
                      </span>
                      {getOldPrice(sub) > getPrice(sub) && (
                        <span className="text-sm font-semibold text-slate-400 line-through">
                          ${getOldPrice(sub)}.00
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              <div className="pt-5 flex justify-between items-center gap-4 tabular-nums">
                <span className="font-bold text-slate-900 text-lg">Estimated Monthly Fee</span>
                <span className="font-extrabold text-indigo-700 text-2xl sm:text-3xl">
                  ${calculateTotal(selectedSubjects)}.00
                </span>
              </div>
            </div>

            <div className="p-5 bg-slate-900 rounded-2xl text-sm sm:text-base font-medium text-slate-200 leading-relaxed">
              <span className="text-indigo-300 font-bold mr-1.5">Note:</span> Classes are held on{' '}
              <strong className="text-white">Google Meet</strong>. Teachers are assigned once the first monthly payment is confirmed via our WhatsApp &amp; email onboarding team. Fees are subject to review based on student challenges.
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 bg-red-50 text-red-700 rounded-xl border border-red-200 text-sm font-semibold"
              >
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={prevStep}
                className="jt-btn-secondary sm:flex-1 min-h-[50px] disabled:opacity-50"
              >
                Back
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit}
                className="sm:flex-[2] min-h-[50px] px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-base transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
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
