import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Phone, Sparkles } from 'lucide-react';
import { Subject, ConsultationRequest, TutoringPlan, GradeLevel, IntroLessonPrefill } from '../types.ts';
import { generateStudyPlan } from '../services/geminiService.ts';
import { trackEvent } from '../services/analytics.ts';
import { BRANDING } from '../constants.ts';
import SectionHeader from './ui/SectionHeader.tsx';

interface ConsultationFormProps {
  onNavigate?: (page: any) => void;
  onBookIntro?: (prefill: IntroLessonPrefill) => void;
}

const mapSubjectToIntroProgramme = (subject: Subject, grade: string): string => {
  switch (subject) {
    case Subject.CODING:
      return 'Coding / Comp. Sci';
    case Subject.MATHS:
      return grade === GradeLevel.GRADE_10 || grade === GradeLevel.GRADE_11 || grade === GradeLevel.GRADE_12
        ? 'Advanced Mathematics'
        : 'Math (Grades 1–9)';
    case Subject.ENGLISH:
      return 'English (Grades 1–9)';
    case Subject.LITERACY:
      return 'Early Literacy (Ages 4–8)';
    case Subject.PHYSICS:
      return 'Physics';
    case Subject.CHEMISTRY:
      return 'Chemistry';
    case Subject.BIOLOGY:
      return 'Biology';
    case Subject.YORUBA:
      return 'Yoruba Language';
    case Subject.IGBO:
      return 'Igbo Language';
    default:
      return 'Math (Grades 1–9)';
  }
};

const ConsultationForm: React.FC<ConsultationFormProps> = ({ onNavigate, onBookIntro }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<TutoringPlan | null>(null);
  const [formData, setFormData] = useState<ConsultationRequest>({
    parentName: '',
    email: '',
    studentName: '',
    schoolName: '',
    grade: GradeLevel.GRADE_7,
    subject: Subject.MATHS,
    location: '',
    description: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const generatedPlan = await generateStudyPlan(formData);
      trackEvent('study_plan_generate', { subject: formData.subject, grade: formData.grade });
      setPlan(generatedPlan);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Unable to generate your study plan right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (plan) {
    return (
      <div className="bg-white p-6 sm:p-10 rounded-2xl sm:rounded-3xl border border-slate-200/90 max-w-4xl mx-auto animate-in fade-in zoom-in-95 duration-300">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Study Plan Ready
              </h1>
              <p className="text-sm sm:text-base font-semibold text-indigo-700 mt-0.5">
                Prepared for {formData.studentName} <span className="text-slate-400 mx-1.5">·</span> {formData.schoolName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPlan(null)}
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-indigo-700 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Modify Details</span>
          </button>
        </div>

        <div className="space-y-8">
          <div className="bg-slate-50 p-6 sm:p-7 rounded-2xl border border-slate-200/90">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-[0.14em] mb-2">
              Academic Strategy
            </h2>
            <p className="text-slate-800 leading-relaxed font-medium text-base sm:text-lg">
              {plan.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-[0.14em] mb-3">
                Focus Roadmap
              </h2>
              <ul className="divide-y divide-slate-200/80 border border-slate-200/90 rounded-2xl bg-white">
                {plan.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-3.5 p-4 sm:p-5">
                    <span className="text-xs font-bold text-indigo-700 tabular-nums mt-1 shrink-0">
                      0{i + 1}
                    </span>
                    <span className="text-base font-medium text-slate-800 leading-relaxed">
                      {rec}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="bg-slate-900 p-6 sm:p-7 rounded-2xl text-white">
                <p className="text-xs font-bold text-indigo-200 uppercase tracking-wider mb-2">
                  Monthly Tuition
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums">
                  {plan.monthlyFee}
                </p>
                <p className="text-sm text-slate-300 font-medium mt-3 leading-relaxed">
                  Pre-payment required for tutor assignment and scheduling.
                </p>
              </div>
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/90">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Standard Schedule
                </p>
                <p className="text-xl font-bold text-slate-900">{plan.estimatedDuration}</p>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row gap-3">
            {onBookIntro && (
              <button
                type="button"
                className="flex-1 min-h-[50px] px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-base transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                onClick={() =>
                  onBookIntro({
                    parentName: formData.parentName,
                    parentEmail: formData.email,
                    childGrade:
                      formData.grade === GradeLevel.AGE_4_8
                        ? 'Ages 4-8 (Early Literacy)'
                        : formData.grade,
                    programme: mapSubjectToIntroProgramme(formData.subject, formData.grade),
                    learningGoals: formData.description || undefined,
                  })
                }
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>Request Free Intro Lesson</span>
              </button>
            )}
            <button
              type="button"
              className="flex-1 jt-btn-dark min-h-[50px]"
              onClick={() => {
                if (onNavigate) {
                  onNavigate('register');
                }
              }}
            >
              <span>Proceed to Enrollment</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 sm:p-10 rounded-2xl sm:rounded-3xl border border-slate-200/90 max-w-4xl mx-auto">
      <div className="mb-8 pb-6 border-b border-slate-200/80">
        <div className="w-11 h-11 bg-indigo-50 text-indigo-700 rounded-xl flex items-center justify-center mb-4">
          <Sparkles className="w-5 h-5" />
        </div>
        <SectionHeader
          as="h1"
          kicker={`Study Plan · ${BRANDING.fullName}`}
          title="Get a Personalised Study Plan"
          description="Live classes via Google Meet, twice per week. Monthly tuition starts at $70."
        />
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <div>
            <label htmlFor="sp-parent-name" className="block text-sm font-bold text-slate-800 mb-1.5">
              Parent Name *
            </label>
            <input
              id="sp-parent-name"
              required
              type="text"
              className="jt-input"
              placeholder="e.g. John Smith"
              value={formData.parentName}
              onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="sp-email" className="block text-sm font-bold text-slate-800 mb-1.5">
              Email *
            </label>
            <input
              id="sp-email"
              required
              type="email"
              className="jt-input"
              placeholder="john@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <div>
            <label htmlFor="sp-student-name" className="block text-sm font-bold text-slate-800 mb-1.5">
              Student Name *
            </label>
            <input
              id="sp-student-name"
              required
              type="text"
              className="jt-input"
              placeholder="First Name"
              value={formData.studentName}
              onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="sp-school" className="block text-sm font-bold text-slate-800 mb-1.5">
              Current School *
            </label>
            <input
              id="sp-school"
              required
              type="text"
              className="jt-input"
              placeholder="School Name"
              value={formData.schoolName}
              onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <div>
            <label htmlFor="sp-location" className="block text-sm font-bold text-slate-800 mb-1.5">
              Country or Region *
            </label>
            <input
              id="sp-location"
              required
              type="text"
              className="jt-input"
              placeholder="e.g. UK, Germany, France, USA, Canada, Nigeria"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="sp-grade" className="block text-sm font-bold text-slate-800 mb-1.5">
              Academic Grade / Age *
            </label>
            <select
              id="sp-grade"
              className="jt-input cursor-pointer"
              value={formData.grade}
              onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
            >
              {Object.values(GradeLevel).map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="sp-subject" className="block text-sm font-bold text-slate-800 mb-1.5">
            Core Subject *
          </label>
          <select
            id="sp-subject"
            className="jt-input cursor-pointer"
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value as Subject })}
          >
            {Object.values(Subject).map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sp-context" className="block text-sm font-bold text-slate-800 mb-1.5">
            Detailed Academic Context
          </label>
          <textarea
            id="sp-context"
            className="jt-input min-h-[136px] resize-none"
            placeholder="Tell us about their school performance, specific topics they find hard, and any character development goals..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-semibold"
          >
            {error}
          </div>
        )}

        <div className="pt-2 space-y-4">
          <button
            disabled={loading}
            type="submit"
            className="jt-btn-primary w-full min-h-[52px] disabled:opacity-60"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Preparing Study Plan...</span>
              </>
            ) : (
              <>
                <span>Generate Geo-Aligned Study Plan</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </>
            )}
          </button>
          <p className="text-center text-slate-500 text-sm font-medium">
            Curriculum-Aligned <span className="mx-1.5">·</span> Custom Study Roadmap <span className="mx-1.5">·</span> {BRANDING.fullName}
          </p>
        </div>
      </form>
    </div>
  );
};

export default ConsultationForm;
