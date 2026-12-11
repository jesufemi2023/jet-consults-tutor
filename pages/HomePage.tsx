import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, BookOpen, Code2, Globe2, GraduationCap } from 'lucide-react';
import PageMeta from '../components/PageMeta';
import Hero from '../components/Hero';
import HowItWorks from '../components/HowItWorks';
import SuccessStoriesSlider from '../components/SuccessStoriesSlider';
import { BRANDING } from '../constants';
import { IntroLessonPrefill } from '../types';

interface HomePageProps {
  onBookIntro: (prefill?: IntroLessonPrefill) => void;
}

const PROGRAMME_TRACKS = [
  {
    title: 'STEM & Coding',
    gradeLabel: 'Grades 1–12',
    summary:
      'Live instruction in Coding & Computer Science (Python, Web Development, AI foundations) alongside Physics, Chemistry, and Biology.',
    priceNote: 'From $100–$120 / month',
    icon: Code2,
  },
  {
    title: 'Core Mathematics & English',
    gradeLabel: 'Grades 1–12',
    summary:
      'Structured school reinforcement and foundation mastery in Mathematics (Grades 1–9 & Advanced Grades 10–12) and English (Grades 1–9).',
    priceNote: '$100–$120 / month',
    icon: BookOpen,
  },
  {
    title: 'Early Literacy & Heritage Languages',
    gradeLabel: 'Pre-K–Grade 2 & Grades 1–12',
    summary:
      'Phonics, reading fluency, and early writing for Ages 4–8 (Pre-K–Grade 2), plus Yoruba and Igbo Language instruction.',
    priceNote: 'From $70–$100 / month',
    icon: Globe2,
  },
];

const HomePage: React.FC<HomePageProps> = ({ onBookIntro }) => {
  const navigate = useNavigate();

  return (
    <>
      <PageMeta
        title="Online STEM, Coding & Academic Tutoring (Grades 1–12)"
        description="Building Tomorrow's Thinkers, Creators and Innovators. Jet Tutor by Jet Consults Academy offers online 1-on-1 and small-group STEM, Mathematics, Science, Coding & Early Literacy programmes for Grades 1–12 and Pre-K–Grade 2."
        path="/"
      />

      <Hero
        onBookIntro={() => onBookIntro()}
        onExploreProgrammes={() => navigate('/programmes')}
        onStart={() => navigate('/study-plan')}
        onStories={() => navigate('/success-stories')}
        onExplorePartnerships={() => navigate('/partnerships')}
      />

      {/* Concise Programmes Snapshot linking to /programmes */}
      <section className="py-16 sm:py-24 bg-white px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
            <div className="max-w-3xl">
              <p className="text-indigo-700 font-bold tracking-[0.14em] uppercase text-base sm:text-lg mb-4">
                Curriculum Overview · {BRANDING.fullName}
              </p>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-[1.15] tracking-tight text-balance">
                Focused online programmes built for measurable school progress
              </h2>
              <p className="mt-4 text-lg sm:text-xl text-slate-700 font-medium leading-relaxed">
                Every monthly plan includes 8 live 60-minute Google Meet lessons (twice weekly), available in One-on-One or Small-Group (3–5 students) formats.
              </p>
            </div>
            <Link
              to="/programmes"
              className="w-full sm:w-auto px-7 py-4 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl font-extrabold text-base sm:text-lg transition-all inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0"
            >
              <span>View All Programmes &amp; Pricing</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            {PROGRAMME_TRACKS.map((track) => {
              const Icon = track.icon;
              return (
                <div
                  key={track.title}
                  className="bg-slate-50 rounded-[2rem] p-8 border border-slate-200/80 hover:border-indigo-200 hover:bg-white hover:shadow-xl hover:shadow-indigo-100/40 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-sm sm:text-base font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/70 px-3.5 py-1 rounded-xl">
                        {track.gradeLabel}
                      </span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-slate-900 mb-3 leading-snug">
                      {track.title}
                    </h3>
                    <p className="text-slate-700 text-[17px] sm:text-lg leading-relaxed font-medium mb-6">
                      {track.summary}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-slate-200/70 flex items-center justify-between gap-4">
                    <span className="text-base sm:text-lg font-extrabold text-slate-900">
                      {track.priceNote}
                    </span>
                    <Link
                      to="/programmes"
                      className="inline-flex items-center gap-1.5 text-base font-extrabold text-indigo-700 hover:text-indigo-900 transition-colors"
                    >
                      <span>Explore</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <HowItWorks />

      <SuccessStoriesSlider onViewAll={() => navigate('/success-stories')} />

      {/* Concise Partnership Callout linking to /partnerships */}
      <section className="py-16 sm:py-20 bg-slate-50 px-4 sm:px-6 border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto bg-white rounded-[2.5rem] p-8 sm:p-12 lg:p-14 border border-slate-200/80 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2.5 text-indigo-700 font-bold uppercase tracking-[0.12em] text-sm sm:text-base">
              <Building2 className="w-5 h-5" />
              <span>For Schools &amp; Educational Organisations</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Partner with Jet Tutor – Expand Learning Opportunities.
            </h2>
            <p className="text-lg text-slate-700 font-medium leading-relaxed">
              Explore prospective school partnerships, student referral programmes, and educational collaborations with {BRANDING.fullName}.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3.5 w-full lg:w-auto shrink-0">
            <Link
              to="/partnerships"
              className="px-7 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-extrabold text-base sm:text-lg transition-all shadow-lg shadow-indigo-200 inline-flex items-center justify-center gap-2.5 whitespace-nowrap"
            >
              <span>Explore Partnership Opportunities</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/about"
              className="px-7 py-4 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-2xl font-bold text-base sm:text-lg transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <GraduationCap className="w-5 h-5" />
              <span>About Our Academy</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Final Conversion CTA Banner */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto rounded-[3rem] sm:rounded-[4rem] bg-slate-900 relative overflow-hidden shadow-2xl shadow-indigo-100/30">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-blue-600/20" />
          <div className="relative z-10 p-10 sm:p-20 text-center max-w-4xl mx-auto">
            <p className="text-base font-bold uppercase tracking-[0.14em] text-indigo-200 mb-5">
              Grades 1–12 &amp; Early Literacy (Ages 4–8) · 8 Monthly 60-Minute Lessons
            </p>
            <h2 className="text-4xl sm:text-6xl font-black text-white mb-7 tracking-tight leading-[1.1] text-balance">
              Give your child a confident academic edge.
            </h2>
            <p className="text-lg sm:text-xl text-slate-100 mb-10 leading-relaxed max-w-2xl mx-auto font-normal">
              Request your free 60-minute introductory lesson via WhatsApp (times confirmed personally with you) or start registration for a monthly 1-on-1 or small-group (3–5 students) plan.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
              <button
                type="button"
                onClick={() => onBookIntro()}
                className="w-full sm:w-auto px-10 py-5 bg-white text-slate-900 rounded-2xl font-black text-lg hover:bg-indigo-50 transition-all duration-200 shadow-xl shadow-black/20 inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Book a Free Lesson</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <Link
                to="/register"
                className="w-full sm:w-auto px-10 py-5 bg-white/10 text-white border border-white/25 rounded-2xl font-black text-lg hover:bg-white/15 transition-all duration-200 whitespace-nowrap text-center"
              >
                Enroll Now
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default HomePage;
