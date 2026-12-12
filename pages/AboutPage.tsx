import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Star } from 'lucide-react';
import PageMeta from '../components/PageMeta';
import Features from '../components/Features';
import FounderProfile from '../components/TeacherProfiles';
import SectionHeader from '../components/ui/SectionHeader';
import { BRANDING } from '../constants';
import { IntroLessonPrefill } from '../types';

interface AboutPageProps {
  onBookIntro: (prefill?: IntroLessonPrefill) => void;
}

const AboutPage: React.FC<AboutPageProps> = ({ onBookIntro }) => {
  return (
    <>
      <PageMeta
        title="About Us"
        description="Learn about Jet Tutor—our mission, educational values, character mentorship, and founder leadership serving students globally."
        path="/about"
      />

      <div className="pt-20 sm:pt-24">
        {/* About Intro Section */}
        <section id="about" className="py-14 sm:py-20 bg-white border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <div className="aspect-[4/3.6] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                <img
                  src="/images/about-mentorship.webp"
                  alt="Student and tutor engaged in a live online Jet Tutor lesson"
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <SectionHeader
                as="h1"
                kicker={`About ${BRANDING.name}`}
                title="Structured learning beyond the classroom."
              />

              <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-medium">
                {BRANDING.name}, operated by {BRANDING.parentOrg}, is an online education provider delivering live instruction in STEM, Mathematics, Science, Coding, Languages, and Early Literacy via Google Meet for Grades 1–12 and Early Literacy (Pre-K–Grade 2) across the UK, Europe, USA, Canada, and Nigeria. We align our lessons with each student&apos;s school curriculum and syllabus—reinforcing classroom learning, strengthening understanding, filling knowledge gaps, and helping every student develop the knowledge, confidence, and skills needed to excel academically.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200/90">
                  <div className="w-10 h-10 bg-indigo-50 text-indigo-700 rounded-xl flex items-center justify-center mb-4">
                    <Star className="w-5 h-5" />
                  </div>
                  <h2 className="font-bold text-slate-900 text-lg mb-1.5">Mentorship</h2>
                  <p className="text-slate-700 font-medium leading-relaxed text-base">
                    Personalised guidance tailored to your child&apos;s grade, curriculum, and learning style.
                  </p>
                </div>

                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200/90">
                  <div className="w-10 h-10 bg-indigo-50 text-indigo-700 rounded-xl flex items-center justify-center mb-4">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <h2 className="font-bold text-slate-900 text-lg mb-1.5">Strong Foundations</h2>
                  <p className="text-slate-700 font-medium leading-relaxed text-base">
                    Reinforcing classroom topics, filling knowledge gaps, and helping students achieve mastery in STEM, coding, mathematics, science, and early literacy.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Features />

        <FounderProfile />

        {/* Closing Action Strip */}
        <section className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-slate-900 p-8 sm:p-14 text-center">
              <div className="max-w-3xl mx-auto space-y-5">
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  Experience {BRANDING.name} with a free introductory lesson
                </h2>
                <p className="text-base sm:text-lg text-slate-200 font-normal max-w-2xl mx-auto leading-relaxed">
                  See how our structured, character-minded tutoring supports your child&apos;s school curriculum before committing to a monthly plan.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-3">
                  <button
                    type="button"
                    onClick={() => onBookIntro()}
                    className="w-full sm:w-auto min-h-[50px] px-7 py-3.5 bg-white text-slate-900 rounded-xl font-bold text-base hover:bg-indigo-50 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <span>Book a Free Lesson</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                  <Link
                    to="/programmes"
                    className="w-full sm:w-auto min-h-[50px] px-7 py-3.5 bg-slate-800 text-white border border-slate-700 rounded-xl font-bold text-base hover:bg-slate-700 transition-colors inline-flex items-center justify-center whitespace-nowrap"
                  >
                    Explore Programmes
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default AboutPage;
