import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, BookOpen, Code2, Globe2, GraduationCap } from 'lucide-react';
import PageMeta from '../components/PageMeta';
import Hero from '../components/Hero';
import HowItWorks from '../components/HowItWorks';
import SuccessStoriesSlider from '../components/SuccessStoriesSlider';
import SectionHeader from '../components/ui/SectionHeader';
import { BRANDING } from '../constants';
import { educators } from '../data/educators';
import { IntroLessonPrefill } from '../types';

interface HomePageProps {
  onBookIntro: (prefill?: IntroLessonPrefill) => void;
}

const PROGRAMME_TRACKS = [
  {
    title: 'STEM & Coding',
    gradeLabel: 'Grades 1–12',
    summary:
      'Live instruction in Coding & Computer Science (Python, Web Development, AI basics) alongside Physics, Chemistry, and Biology.',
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
  const founder = educators[0];

  return (
    <>
      <PageMeta
        title="Online STEM, Coding & Academic Tutoring (Grades 1–12)"
        description="Building Tomorrow's Thinkers, Creators and Innovators. Jet Tutor offers online 1-on-1 and small-group STEM, Mathematics, Science, Coding & Early Literacy programmes for Grades 1–12 and Pre-K–Grade 2."
        path="/"
      />

      <Hero
        onBookIntro={() => onBookIntro()}
        onExploreProgrammes={() => navigate('/programmes')}
        onStart={() => navigate('/study-plan')}
        onStories={() => navigate('/success-stories')}
        onExplorePartnerships={() => navigate('/partnerships')}
      />

      {/* Programmes & Tuition Overview */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <SectionHeader
              kicker={`Curriculum Overview · ${BRANDING.name}`}
              title="Focused online programmes built for measurable school progress"
              description="We align every lesson with your child's school curriculum and syllabus to reinforce classroom learning, fill knowledge gaps, and build topic mastery—delivered across 8 live 60-minute Google Meet lessons per month in 1-on-1 or Small-Group (3–5 students) formats."
            />
            <Link
              to="/programmes"
              className="jt-btn-dark w-full sm:w-auto self-start lg:self-end"
            >
              <span>View All Programmes &amp; Pricing</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {PROGRAMME_TRACKS.map((track) => {
              const Icon = track.icon;
              return (
                <div
                  key={track.title}
                  className="bg-slate-50 rounded-2xl p-7 border border-slate-200/90 hover:border-slate-300 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center mb-5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-semibold text-indigo-700 mb-1.5">
                      {track.gradeLabel}
                    </p>
                    <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-3 leading-snug">
                      {track.title}
                    </h3>
                    <p className="text-slate-700 text-base leading-relaxed font-medium mb-6">
                      {track.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between gap-4">
                    <span className="text-base font-bold text-slate-900 tabular-nums">
                      {track.priceNote}
                    </span>
                    <Link
                      to="/programmes"
                      className="inline-flex items-center gap-1.5 text-base font-bold text-indigo-700 hover:text-indigo-900 transition-colors whitespace-nowrap"
                    >
                      <span>Explore</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <HowItWorks />

      {/* Founder & Brand Credibility Summary */}
      {founder && (
        <section className="py-16 sm:py-24 bg-white border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-5">
                <div className="aspect-[4/4.5] max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src={founder.image}
                    alt={`${founder.name} — ${founder.role} at ${BRANDING.name}`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <SectionHeader
                  kicker="Academic Leadership"
                  title={`Led by ${founder.name}`}
                />

                <p className="text-base font-semibold text-slate-600">
                  {founder.role}
                  <span className="mx-2 text-slate-400" aria-hidden="true">·</span>
                  {founder.degree}
                  <span className="mx-2 text-slate-400" aria-hidden="true">·</span>
                  {founder.experience}
                </p>

                <p className="text-base sm:text-lg text-slate-700 font-medium leading-relaxed">
                  {founder.bio}
                </p>

                <div className="text-base text-slate-700 font-medium">
                  <span className="font-bold text-slate-900">Core focus areas: </span>
                  {founder.specialties.join(' · ')}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-3.5">
                  <Link
                    to="/about"
                    className="jt-btn-dark w-full sm:w-auto"
                  >
                    <GraduationCap className="w-4 h-4 shrink-0" />
                    <span>About {BRANDING.name} &amp; Full Founder Profile</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => onBookIntro()}
                    className="jt-btn-secondary w-full sm:w-auto"
                  >
                    <span>Book a Free Lesson</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <SuccessStoriesSlider onViewAll={() => navigate('/success-stories')} />

      {/* Institutional Partnership Callout */}
      <section className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl p-8 sm:p-12 border border-slate-200 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <p className="inline-flex items-center gap-2 text-sm sm:text-base font-bold uppercase tracking-[0.06em] text-indigo-700">
                <Building2 className="w-4 h-4 shrink-0" />
                <span>For Schools &amp; Educational Organisations</span>
              </p>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Partner with Jet Tutor – Expand Learning Opportunities.
              </h2>
              <p className="text-base sm:text-lg text-slate-700 font-medium leading-relaxed">
                Explore prospective school partnerships, student referral partnerships, and educational programme collaborations with {BRANDING.name} ({BRANDING.parentOrg}).
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3.5 w-full lg:w-auto shrink-0">
              <Link
                to="/partnerships"
                className="jt-btn-primary w-full sm:w-auto"
              >
                <span>Explore Partnership Opportunities</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Final Conversion CTA Banner */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-slate-900 p-8 sm:p-14 lg:p-16 text-center max-w-none">
            <div className="max-w-3xl mx-auto">
              <p className="text-sm sm:text-base font-bold uppercase tracking-[0.06em] text-indigo-200 mb-4">
                Grades 1–12 &amp; Early Literacy (Ages 4–8) · 8 Monthly 60-Minute Lessons
              </p>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-6 tracking-tight leading-[1.12]">
                Give your child a confident academic edge.
              </h2>
              <p className="text-base sm:text-lg text-slate-200 mb-8 leading-relaxed font-normal">
                Request your free 60-minute introductory lesson via WhatsApp (times confirmed personally with you) or register directly for a monthly 1-on-1 or small-group (3–5 students) plan.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => onBookIntro()}
                  className="w-full sm:w-auto min-h-[52px] px-8 py-3.5 bg-white text-slate-900 rounded-xl font-bold text-base sm:text-lg hover:bg-indigo-50 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <span>Book a Free Lesson</span>
                  <ArrowRight className="w-5 h-5 shrink-0" />
                </button>
                <Link
                  to="/register"
                  className="w-full sm:w-auto min-h-[52px] px-8 py-3.5 bg-slate-800 text-white border border-slate-700 rounded-xl font-bold text-base sm:text-lg hover:bg-slate-700 transition-colors inline-flex items-center justify-center whitespace-nowrap"
                >
                  Enroll Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default HomePage;
