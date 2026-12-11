import React, { useState } from 'react';
import { ArrowRight, Check, Clock, Users } from 'lucide-react';
import { IntroLessonPrefill } from '../types';

type ProgrammeCategory =
  | 'All Programmes'
  | 'STEM & Technology'
  | 'Academic Excellence'
  | 'Language & Literacy';

interface ProgrammeItem {
  name: string;
  regKey: string;
  category: Exclude<ProgrammeCategory, 'All Programmes'>;
  gradeRange?: string;
  description: string;
  objectives: [string, string, string];
  icon: React.ReactNode;
  gradient: string;
  price: number;
  oldPrice: number;
}

const CATEGORIES: ProgrammeCategory[] = [
  'All Programmes',
  'STEM & Technology',
  'Academic Excellence',
  'Language & Literacy',
];

const programmes: ProgrammeItem[] = [
  {
    name: 'Coding / Comp. Sci',
    regKey: 'Coding',
    category: 'STEM & Technology',
    gradeRange: 'Grades 1–12',
    description:
      'Building the next generation of creators. Logic-first teaching in Python, Web Development, and AI basics.',
    objectives: [
      'Python & web development logic',
      'Guided hands-on coding projects',
      'AI foundations & computational thinking',
    ],
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    ),
    gradient: 'from-teal-500 to-blue-600',
    price: 120,
    oldPrice: 150,
  },
  {
    name: 'Math (Grades 1–9)',
    regKey: 'Math (Grades 3-9)',
    category: 'Academic Excellence',
    gradeRange: 'Grades 1–9',
    description:
      'Strengthening foundational mathematics. We focus on arithmetic, logic, and problem-solving for classroom success.',
    objectives: [
      'Arithmetic, fractions & core numeracy',
      'Word problems & logical reasoning',
      'Homework & classroom reinforcement',
    ],
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    ),
    gradient: 'from-green-500 to-teal-600',
    price: 100,
    oldPrice: 130,
  },
  {
    name: 'Advanced Mathematics',
    regKey: 'Mathematics',
    category: 'Academic Excellence',
    gradeRange: 'Grades 10–12',
    description:
      'From Algebra to Calculus. We reinforce classroom logic and solve complex school assignments together.',
    objectives: [
      'Algebra, trigonometry & functions',
      'Geometry & calculus readiness',
      'Exam problem-solving confidence',
    ],
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    ),
    gradient: 'from-blue-500 to-indigo-600',
    price: 120,
    oldPrice: 150,
  },
  {
    name: 'English (Grades 1–9)',
    regKey: 'English (Grades 3-9)',
    category: 'Academic Excellence',
    gradeRange: 'Grades 1–9',
    description:
      'Strengthening core language skills. We focus on grammar, comprehension, and writing to ensure classroom success.',
    objectives: [
      'Grammar & structured essay writing',
      'Reading comprehension & analysis',
      'Vocabulary & clear communication',
    ],
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
    gradient: 'from-emerald-500 to-green-600',
    price: 100,
    oldPrice: 130,
  },
  {
    name: 'Physics',
    regKey: 'Physics',
    category: 'Academic Excellence',
    gradeRange: 'Grades 10–12',
    description:
      'Mastering Mechanics, Electricity, and Thermodynamics through simplified, school-aligned tutorials.',
    objectives: [
      'Mechanics, motion & forces',
      'Electricity, optics & energy concepts',
      'Step-by-step equation mastery',
    ],
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    gradient: 'from-indigo-500 to-purple-600',
    price: 120,
    oldPrice: 150,
  },
  {
    name: 'Chemistry',
    regKey: 'Chemistry',
    category: 'Academic Excellence',
    gradeRange: 'Grades 10–12',
    description:
      'Organic and Inorganic chemistry made simple. We help students excel in their school lab reports and theories.',
    objectives: [
      'Atomic structure & chemical bonding',
      'Stoichiometry & balanced reactions',
      'Organic & inorganic fundamentals',
    ],
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a2 2 0 00-1.96 1.414l-.727 2.903a2 2 0 01-3.156 1.157l-2.414-1.811a2 2 0 00-2.422 0l-2.414 1.811a2 2 0 01-3.156-1.157l-.727-2.903a2 2 0 00-1.96-1.414l-2.387.477a2 2 0 00-1.022.547" />
      </svg>
    ),
    gradient: 'from-purple-500 to-pink-600',
    price: 120,
    oldPrice: 150,
  },
  {
    name: 'Biology',
    regKey: 'Biology',
    category: 'Academic Excellence',
    description:
      'Cell biology, genetics, human physiology, and ecology made clear through structured, school-aligned live sessions.',
    objectives: [
      'Cell structure & human physiology',
      'Genetics, ecology & classification',
      'Lab concepts & exam question mastery',
    ],
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
      </svg>
    ),
    gradient: 'from-lime-600 to-emerald-600',
    price: 100,
    oldPrice: 120,
  },
  {
    name: 'Early Literacy (Ages 4–8)',
    regKey: 'Reading & Writing (Ages 4-8)',
    category: 'Language & Literacy',
    gradeRange: 'Ages 4–8 (Pre-K – Grade 2)',
    description:
      'Learn to read and write fluently. We build foundational phonics, vocabulary, and writing skills in an engaging way.',
    objectives: [
      'Phonics & early reading fluency',
      'Sentence formation & neat handwriting',
      'Vocabulary growth & reading confidence',
    ],
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
    gradient: 'from-amber-500 to-orange-600',
    price: 100,
    oldPrice: 130,
  },
  {
    name: 'Yoruba Language',
    regKey: 'Yoruba Language',
    category: 'Language & Literacy',
    gradeRange: 'Grades 1–12 & Ages 4–8',
    description:
      'Learn to speak, read, and understand Yoruba fluently. Fun, interactive conversation, tone practice, and cultural connection.',
    objectives: [
      'Everyday conversational speaking',
      'Tone accuracy & pronunciation',
      'Reading & cultural connection',
    ],
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
      </svg>
    ),
    gradient: 'from-emerald-500 to-teal-600',
    price: 70,
    oldPrice: 100,
  },
  {
    name: 'Igbo Language',
    regKey: 'Igbo Language',
    category: 'Language & Literacy',
    gradeRange: 'Grades 1–12 & Ages 4–8',
    description:
      'Build confidence speaking and understanding Igbo. Interactive conversation, vocabulary, pronunciation, and cultural fluency.',
    objectives: [
      'Confident conversational speaking',
      'Everyday vocabulary & pronunciation',
      'Reading basics & cultural fluency',
    ],
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
    ),
    gradient: 'from-cyan-500 to-blue-600',
    price: 70,
    oldPrice: 100,
  },
];

const logisticsDetails = [
  {
    title: '1-on-1 & Small Groups (3–5)',
    subtitle: '8 Lessons / Month • 60 Min Each',
    desc: 'We focus primarily on personalised 1-on-1 tutoring. Small-group classes (3 to 5 students, strictly capped at 5) are formed when peers of the same grade and timezone are available—ask us on WhatsApp to check current openings.',
  },
  {
    title: 'Monthly Tuition by Subject',
    subtitle: 'Starting at $70 / Subject',
    desc: 'Yoruba & Igbo Languages: $70/month. Early Literacy (Ages 4–8), Grades 1–9 Math/English & Biology: $100/month. Coding, Advanced Mathematics, Physics & Chemistry: $120/month.',
  },
  {
    title: 'Start with a Free Intro Lesson',
    subtitle: 'Scheduling Confirmed on WhatsApp',
    desc: 'Request a free 60-minute introductory lesson via WhatsApp before committing to monthly enrolment. Requests are not auto-booked—our team confirms a convenient time with you directly.',
  },
];

interface ProgramsSectionProps {
  onBookIntro: (prefill: IntroLessonPrefill) => void;
  onEnrollProgramme?: (regKey: string) => void;
}

const ProgramsSection: React.FC<ProgramsSectionProps> = ({
  onBookIntro,
  onEnrollProgramme,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ProgrammeCategory>('All Programmes');

  const filteredProgrammes =
    selectedCategory === 'All Programmes'
      ? programmes
      : programmes.filter((p) => p.category === selectedCategory);

  return (
    <section
      id="programs"
      className="py-16 sm:py-24 bg-slate-50 px-4 sm:px-6 scroll-mt-20 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col lg:flex-row justify-between lg:items-end mb-8 sm:mb-10 gap-8">
          <div className="max-w-3xl">
            <p className="text-indigo-700 font-bold tracking-[0.14em] uppercase text-base sm:text-lg mb-4 flex items-center">
              <span className="w-10 h-px bg-indigo-600 mr-4" />
              Our Curriculum
            </p>
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-[1.12] tracking-tight">
              Comprehensive{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-600">
                Academic Programmes
              </span>
            </h2>
            <p className="mt-5 text-lg sm:text-xl text-slate-700 font-medium leading-relaxed">
              Live online tutoring via Google Meet for Grades 1–12, plus Early Literacy for Ages 4–8 (Pre-K – Grade 2). Choose personalised 1-on-1 coaching or small-group classes of 3 to 5 students.
            </p>
          </div>
          <div className="shrink-0">
            <div className="px-6 py-4 bg-white rounded-2xl border border-slate-200 text-base sm:text-lg font-extrabold text-slate-800 shadow-sm inline-flex items-center gap-3">
              <span>Monthly Tuition: Starts at $70 / Subject</span>
            </div>
          </div>
        </div>

        {/* Verified Monthly Tuition Tiers Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 sm:mb-10">
          <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-slate-600">Heritage Languages</p>
              <p className="text-base font-extrabold text-slate-900">Yoruba &amp; Igbo Languages</p>
            </div>
            <span className="text-xl font-black text-indigo-700 tabular-nums shrink-0">$70/mo</span>
          </div>
          <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-slate-600">Core, Literacy &amp; Biology</p>
              <p className="text-base font-extrabold text-slate-900">Early Literacy, Grades 1–9 &amp; Biology</p>
            </div>
            <span className="text-xl font-black text-indigo-700 tabular-nums shrink-0">$100/mo</span>
          </div>
          <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-slate-600">Advanced STEM &amp; Coding</p>
              <p className="text-base font-extrabold text-slate-900">Coding, Adv. Math, Physics &amp; Chem</p>
            </div>
            <span className="text-xl font-black text-indigo-700 tabular-nums shrink-0">$120/mo</span>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="flex flex-wrap gap-2.5 sm:gap-3 mb-10 sm:mb-12"
          role="tablist"
          aria-label="Filter programmes by category"
        >
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(category)}
                className={`px-5 py-3 rounded-xl text-base sm:text-lg font-extrabold tracking-wide transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-indigo-200 hover:text-indigo-700'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Programmes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-20 sm:mb-24">
          {filteredProgrammes.map((sub) => (
            <div
              key={sub.name}
              className="group relative bg-white p-7 sm:p-9 rounded-[2rem] border border-slate-200/80 hover:border-indigo-200 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-100/50 flex flex-col justify-between overflow-hidden"
            >
              <div>
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${sub.gradient} flex items-center justify-center text-white shadow-md shrink-0`}
                  >
                    {sub.icon}
                  </div>
                  <div className="text-right">
                    <div className="flex items-baseline justify-end gap-2 tabular-nums">
                      <span className="text-2xl sm:text-3xl font-black text-indigo-600">
                        ${sub.price}
                      </span>
                      {sub.oldPrice > sub.price && (
                        <span className="text-lg font-bold text-slate-500 line-through">
                          ${sub.oldPrice}
                        </span>
                      )}
                    </div>
                    <span className="text-sm sm:text-base font-bold text-slate-600 uppercase tracking-wider">
                      per month
                    </span>
                  </div>
                </div>

                <p className="text-base font-bold uppercase tracking-wider text-indigo-700 mb-2">
                  {sub.category}{sub.gradeRange ? ` · ${sub.gradeRange}` : ''}
                </p>

                <h3 className="text-2xl font-extrabold text-slate-900 mb-3">
                  {sub.name}
                </h3>

                <p className="text-slate-700 text-[17px] sm:text-lg leading-relaxed font-medium mb-5">
                  {sub.description}
                </p>

                <ul className="space-y-3 mb-6">
                  {sub.objectives.map((obj) => (
                    <li
                      key={obj}
                      className="flex items-start gap-2.5 text-base sm:text-[17px] text-slate-800 font-medium leading-snug"
                    >
                      <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5 stroke-[2.5]" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-slate-100 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-base font-bold text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-indigo-600 shrink-0" />
                    8 lessons/mo · 60 min
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-indigo-600 shrink-0" />
                    1-on-1 &amp; Group (3–5)
                  </span>
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => onBookIntro({ programme: sub.name })}
                    className="w-full py-3.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-base transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                  >
                    <span>Book a Free Intro Lesson</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                  {onEnrollProgramme && (
                    <button
                      type="button"
                      onClick={() => onEnrollProgramme(sub.regKey)}
                      aria-label={`Start monthly registration for ${sub.name}`}
                      className="w-full py-3.5 px-5 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl font-bold text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                    >
                      Register Now
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Logistics & Enrollment Summary */}
        <div className="bg-white rounded-[2.5rem] sm:rounded-[3rem] p-8 sm:p-14 border border-slate-200/80 shadow-xl shadow-slate-200/30">
          <div className="text-center mb-10 sm:mb-12">
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
              Logistics &amp; Enrolment
            </h3>
            <p className="text-slate-700 font-medium text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
              Clear monthly structure designed around consistent progress and international parent schedules.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            {logisticsDetails.map((prog) => (
              <div
                key={prog.title}
                className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 sm:p-8"
              >
                <p className="text-base font-bold text-indigo-700 uppercase tracking-wider mb-3">
                  {prog.subtitle}
                </p>
                <h4 className="text-2xl font-extrabold text-slate-900 mb-3">
                  {prog.title}
                </h4>
                <p className="text-slate-700 text-[17px] sm:text-lg leading-relaxed font-medium">
                  {prog.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProgramsSection;

