import React from 'react';
import { User, Users, Check, ArrowRight } from 'lucide-react';
import SectionHeader from './ui/SectionHeader';
import { IntroLessonPrefill } from '../types';

interface FormatComparisonProps {
  onBookIntro: (prefill: IntroLessonPrefill) => void;
}

const FormatComparison: React.FC<FormatComparisonProps> = ({ onBookIntro }) => {
  return (
    <section id="formats" className="py-16 sm:py-24 bg-white border-b border-slate-200/80 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 sm:mb-14">
          <SectionHeader
            kicker="Learning Formats"
            title="Choose the format that fits your child best"
            description="Both formats run live on Google Meet with 8 lessons per month and 60 minutes per lesson."
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          {/* One-on-One Tutoring */}
          <div className="bg-slate-50 rounded-2xl p-7 sm:p-10 border border-slate-200/90 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-indigo-700 text-white flex items-center justify-center shrink-0">
                  <User className="w-6 h-6" />
                </div>
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-indigo-700">
                  Most Personalised
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1.5">
                One-on-One Tutoring
              </h3>
              <p className="text-indigo-700 font-semibold text-base sm:text-lg mb-6">
                Personal attention. Learning at your child&apos;s pace.
              </p>

              <ul className="space-y-3.5 mb-8">
                {[
                  'Individual instruction tailored strictly to your child',
                  'Personalised learning objectives aligned to their school grade',
                  'Pacing and attention adjusted to your child’s exact learning needs',
                  'Direct, uninterrupted tutor interaction throughout every class',
                  '8 monthly lessons · 60 minutes per lesson',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-slate-800 font-medium text-base leading-relaxed">
                    <Check className="w-5 h-5 text-indigo-700 shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onBookIntro({ learningFormat: 'One-on-One Tutoring' })}
              className="jt-btn-dark w-full min-h-[50px]"
            >
              <span>Book a Free Introductory Lesson</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>

          {/* Small-Group Tutoring */}
          <div className="bg-slate-900 text-white rounded-2xl p-7 sm:p-10 border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-indigo-200">
                  3 to 5 Students Max
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-1.5">
                Small-Group Tutoring
              </h3>
              <p className="text-indigo-200 font-semibold text-base sm:text-lg mb-6">
                Learn together. Grow together.
              </p>

              <ul className="space-y-3.5 mb-6">
                {[
                  'Small, focused classes of 3 to 5 students (strictly capped at 5)',
                  'Interactive learning where every student participates actively',
                  'Collaborative problem-solving and guided group activities',
                  'Opportunities to share ideas and build confidence with peers',
                  '8 monthly lessons · 60 minutes per lesson',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-slate-100 font-medium text-base leading-relaxed">
                    <Check className="w-5 h-5 text-indigo-300 shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <p className="text-sm sm:text-base text-slate-300 border-t border-slate-800 pt-5 mb-8 leading-relaxed">
                Group class availability depends on matching 3–5 students of the same grade and timezone. Ask us on WhatsApp to check current openings for your child&apos;s grade.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onBookIntro({ learningFormat: 'Small-Group Tutoring (3–5 students)' })}
              className="w-full min-h-[50px] px-6 py-3 bg-white hover:bg-indigo-50 text-slate-900 rounded-xl font-bold text-base transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Explore Group Classes</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FormatComparison;
