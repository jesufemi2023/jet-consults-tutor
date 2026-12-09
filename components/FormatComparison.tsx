import React from 'react';
import { User, Users, Check, ArrowRight } from 'lucide-react';
import { IntroLessonPrefill } from '../types';

interface FormatComparisonProps {
  onBookIntro: (prefill: IntroLessonPrefill) => void;
}

const FormatComparison: React.FC<FormatComparisonProps> = ({ onBookIntro }) => {
  return (
    <section id="formats" className="py-16 sm:py-24 bg-white px-4 sm:px-6 scroll-mt-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mb-14 sm:mb-16">
          <p className="text-indigo-700 font-bold tracking-[0.14em] uppercase text-base sm:text-lg mb-4">
            Learning Formats
          </p>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-[1.15] tracking-tight text-balance">
            Choose the format that fits your child best
          </h2>
          <p className="mt-5 text-lg sm:text-xl text-slate-700 font-medium leading-relaxed">
            Both formats run live on Google Meet with <strong className="text-slate-900">8 lessons per month</strong> and <strong className="text-slate-900">60 minutes per lesson</strong>.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* One-on-One Tutoring */}
          <div className="bg-slate-50 rounded-[2.5rem] p-8 sm:p-12 border border-slate-200 flex flex-col justify-between transition-all hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/40">
            <div>
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-200">
                  <User className="w-7 h-7" />
                </div>
                <span className="text-base font-bold uppercase tracking-wider text-indigo-700">
                  Most Personalised
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
                One-on-One Tutoring
              </h3>
              <p className="text-indigo-700 font-bold text-lg mb-6">
                Personal attention. Learning at your child&apos;s pace.
              </p>

              <ul className="space-y-4 mb-8">
                {[
                  'Individual instruction tailored strictly to your child',
                  'Personalised learning objectives aligned to their school grade',
                  'Pacing and attention adjusted to your child’s exact learning needs',
                  'Direct, uninterrupted tutor interaction throughout every class',
                  '8 monthly lessons · 60 minutes per lesson',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-slate-800 font-medium text-base sm:text-lg leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 mt-1.5">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onBookIntro({ learningFormat: 'One-on-One Tutoring' })}
              className="w-full py-4 px-5 sm:px-6 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl font-extrabold text-lg tracking-wide transition-all flex items-center justify-center gap-2.5 shadow-lg text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <span>Book a Free Introductory Lesson</span>
              <ArrowRight className="w-5 h-5 shrink-0" />
            </button>
          </div>

          {/* Small-Group Tutoring */}
          <div className="bg-slate-900 text-white rounded-[2.5rem] p-8 sm:p-12 border border-slate-800 flex flex-col justify-between transition-all hover:shadow-2xl">
            <div>
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-indigo-500 text-white flex items-center justify-center shadow-lg shadow-indigo-900/50">
                  <Users className="w-7 h-7" />
                </div>
                <span className="text-base font-bold uppercase tracking-wider text-indigo-200">
                  3 to 5 Students Max
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
                Small-Group Tutoring
              </h3>
              <p className="text-indigo-200 font-bold text-lg mb-6">
                Learn together. Grow together.
              </p>

              <ul className="space-y-4 mb-6">
                {[
                  'Small, focused classes of 3 to 5 students (strictly capped at 5)',
                  'Interactive learning where every student participates actively',
                  'Collaborative problem-solving and guided group activities',
                  'Opportunities to share ideas and build confidence with peers',
                  '8 monthly lessons · 60 minutes per lesson',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-slate-100 font-medium text-base sm:text-lg leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-indigo-500/30 text-indigo-200 flex items-center justify-center shrink-0 mt-1.5">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <p className="text-base sm:text-[17px] text-slate-200 bg-slate-800/80 border border-slate-700 rounded-2xl p-4 sm:p-5 mb-8 leading-relaxed">
                Group class availability depends on matching 3–5 students of the same grade and timezone. Ask us on WhatsApp to check current openings for your child&apos;s grade.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onBookIntro({ learningFormat: 'Small-Group Tutoring (3–5 students)' })}
              className="w-full py-4 px-5 sm:px-6 bg-white hover:bg-indigo-50 text-slate-900 rounded-2xl font-extrabold text-lg tracking-wide transition-all flex items-center justify-center gap-2.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Explore Group Classes</span>
              <ArrowRight className="w-5 h-5 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FormatComparison;
