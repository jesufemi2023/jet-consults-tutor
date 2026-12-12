import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  BookText,
  Calculator,
  Check,
  Clock,
  Code2,
  FlaskConical,
  Languages,
  MessageSquare,
  Microscope,
  Sigma,
  Users,
  Zap,
} from 'lucide-react';
import SectionHeader from './ui/SectionHeader';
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
  icon: React.ComponentType<{ className?: string }>;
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
    icon: Code2,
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
    icon: Calculator,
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
    icon: Sigma,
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
    icon: BookOpen,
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
    icon: Zap,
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
    icon: FlaskConical,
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
    icon: Microscope,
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
    icon: BookText,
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
    icon: Languages,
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
    icon: MessageSquare,
    price: 70,
    oldPrice: 100,
  },
];

const logisticsDetails = [
  {
    title: '1-on-1 & Small Groups (3–5)',
    subtitle: '8 Lessons / Month · 60 Min Each',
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
      className="py-14 sm:py-20 bg-slate-50 border-b border-slate-200/80 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row justify-between lg:items-end mb-8 sm:mb-10 gap-6">
          <SectionHeader
            as="h1"
            kicker="Our Curriculum"
            title="Comprehensive Academic Programmes"
            description="Lessons are aligned with each student's school curriculum and syllabus to reinforce classroom learning, close knowledge gaps, and build topic mastery—delivered live via Google Meet for Grades 1–12 and Early Literacy (Ages 4–8) in 1-on-1 or small-group classes (3–5 students)."
          />
          <div className="shrink-0">
            <p className="px-5 py-3.5 bg-white rounded-xl border border-slate-200/90 text-sm sm:text-base font-bold text-slate-900 tabular-nums">
              Monthly Tuition: Starts at $70 / Subject
            </p>
          </div>
        </div>

        {/* Verified Monthly Tuition Tiers Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 sm:mb-10">
          <div className="bg-white border border-slate-200/90 rounded-2xl px-5 py-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Heritage Languages</p>
              <p className="text-base font-bold text-slate-900 mt-0.5">Yoruba &amp; Igbo Languages</p>
            </div>
            <span className="text-xl font-extrabold text-indigo-700 tabular-nums shrink-0">$70/mo</span>
          </div>
          <div className="bg-white border border-slate-200/90 rounded-2xl px-5 py-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Core, Literacy &amp; Biology</p>
              <p className="text-base font-bold text-slate-900 mt-0.5">Early Literacy, Grades 1–9 &amp; Biology</p>
            </div>
            <span className="text-xl font-extrabold text-indigo-700 tabular-nums shrink-0">$100/mo</span>
          </div>
          <div className="bg-white border border-slate-200/90 rounded-2xl px-5 py-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Advanced STEM &amp; Coding</p>
              <p className="text-base font-bold text-slate-900 mt-0.5">Coding, Adv. Math, Physics &amp; Chem</p>
            </div>
            <span className="text-xl font-extrabold text-indigo-700 tabular-nums shrink-0">$120/mo</span>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-10">
          <div
            className="inline-flex flex-wrap gap-1.5 p-1.5 bg-slate-200/70 rounded-xl"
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
                  className={`min-h-[44px] px-4 py-2 rounded-lg text-sm sm:text-base font-bold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-700 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Programmes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16 sm:mb-20">
          {filteredProgrammes.map((sub) => {
            const Icon = sub.icon;
            return (
              <div
                key={sub.name}
                className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/90 hover:border-slate-300 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-right">
                      <div className="flex items-baseline justify-end gap-2 tabular-nums">
                        <span className="text-2xl sm:text-3xl font-extrabold text-indigo-700">
                          ${sub.price}
                        </span>
                        {sub.oldPrice > sub.price && (
                          <span className="text-base font-semibold text-slate-400 line-through">
                            ${sub.oldPrice}
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        per month
                      </span>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-indigo-700 mb-1.5">
                    {sub.category}
                    {sub.gradeRange ? ` · ${sub.gradeRange}` : ''}
                  </p>

                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2.5 leading-snug">
                    {sub.name}
                  </h2>

                  <p className="text-slate-700 text-base leading-relaxed font-medium mb-5">
                    {sub.description}
                  </p>

                  <ul className="space-y-2.5 mb-6">
                    {sub.objectives.map((obj) => (
                      <li
                        key={obj}
                        className="flex items-start gap-2.5 text-sm sm:text-base text-slate-800 font-medium leading-snug"
                      >
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-1 stroke-[2.5]" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-200/80 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-slate-600 tabular-nums">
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
                      className="jt-btn-primary w-full"
                    >
                      <span>Book a Free Intro Lesson</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                    {onEnrollProgramme && (
                      <button
                        type="button"
                        onClick={() => onEnrollProgramme(sub.regKey)}
                        aria-label={`Start monthly registration for ${sub.name}`}
                        className="jt-btn-secondary w-full"
                      >
                        Register Now
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Logistics & Enrollment Summary */}
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          <div className="px-6 sm:px-10 pt-8 pb-6 border-b border-slate-200/80">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">
              Logistics &amp; Enrolment
            </h2>
            <p className="text-slate-700 font-medium text-base sm:text-lg max-w-2xl leading-relaxed">
              Clear monthly structure designed around consistent progress and international parent schedules.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80">
            {logisticsDetails.map((prog) => (
              <div key={prog.title} className="p-6 sm:p-8">
                <p className="text-xs sm:text-sm font-bold text-indigo-700 uppercase tracking-wider mb-2">
                  {prog.subtitle}
                </p>
                <h3 className="text-xl font-bold text-slate-900 mb-2.5">
                  {prog.title}
                </h3>
                <p className="text-slate-700 text-base leading-relaxed font-medium">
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
