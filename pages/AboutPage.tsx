import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, Star } from 'lucide-react';
import PageMeta from '../components/PageMeta';
import Features from '../components/Features';
import FounderProfile from '../components/TeacherProfiles';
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
        description="Learn about Jet Tutor by Jet Consults Academy—our mission, educational values, character mentorship, and founder leadership serving students globally."
        path="/about"
      />

      <div className="pt-20 sm:pt-24">
        {/* About Intro Section */}
        <section id="about" className="py-16 sm:py-24 bg-white px-4 sm:px-6 relative overflow-hidden">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-14 lg:gap-20 relative z-10">
            <div className="flex-1 w-full relative">
              <div className="relative group">
                <div className="absolute -inset-6 bg-indigo-50 rounded-[4rem] rotate-2 group-hover:rotate-1 transition-transform duration-700" />
                <img
                  src="/images/about-mentorship.webp"
                  alt="Student and tutor engaged in a live online Jet Tutor lesson"
                  loading="eager"
                  decoding="async"
                  className="relative rounded-[3rem] shadow-2xl border-8 border-white object-cover aspect-[4/3] w-full"
                />
              </div>
            </div>

            <div className="flex-1 space-y-8">
              <div>
                <p className="text-base font-black text-indigo-700 uppercase tracking-[0.16em] mb-4 flex items-center gap-4">
                  <span className="w-12 h-px bg-indigo-300" />
                  About {BRANDING.fullName}
                </p>
                <h1 className="text-4xl sm:text-5xl font-black text-slate-900 leading-[1.12] tracking-tight">
                  Structured learning{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">
                    beyond the classroom.
                  </span>
                </h1>
              </div>

              <p className="text-lg sm:text-xl text-slate-700 leading-relaxed font-medium">
                {BRANDING.fullName} is an online education provider delivering live instruction in STEM, Mathematics, Science, Coding, Languages, and Early Literacy via Google Meet. Serving students in Grades 1–12 and Early Literacy learners in Pre-K–Grade 2 across the UK, Europe, USA, Canada, and Nigeria, we pair academic mastery with study discipline and character mentorship.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="group p-7 bg-slate-50 rounded-[2rem] border border-slate-200/70 hover:border-indigo-200 transition-all duration-300">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 mb-5 shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all">
                    <Star className="w-6 h-6" />
                  </div>
                  <h2 className="font-black text-slate-900 text-xl sm:text-2xl mb-2 tracking-tight">Mentorship</h2>
                  <p className="text-slate-700 font-medium leading-relaxed text-base sm:text-lg">
                    Personalised guidance tailored to your child&apos;s grade, curriculum, and learning style.
                  </p>
                </div>

                <div className="group p-7 bg-slate-50 rounded-[2rem] border border-slate-200/70 hover:border-blue-200 transition-all duration-300">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 mb-5 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </div>
                  <h2 className="font-black text-slate-900 text-xl sm:text-2xl mb-2 tracking-tight">Strong Foundations</h2>
                  <p className="text-slate-700 font-medium leading-relaxed text-base sm:text-lg">
                    Closing foundational gaps in STEM, coding, mathematics, science, and early literacy.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Features />

        <FounderProfile />

        {/* Closing Action Strip */}
        <section className="py-16 sm:py-20 bg-slate-50 px-4 sm:px-6 border-t border-slate-200/70">
          <div className="max-w-5xl mx-auto text-center space-y-6">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Experience {BRANDING.fullName} with a free introductory lesson
            </h2>
            <p className="text-lg sm:text-xl text-slate-700 font-medium max-w-2xl mx-auto leading-relaxed">
              See how our structured, character-minded tutoring supports your child&apos;s school curriculum before committing to a monthly plan.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onBookIntro()}
                className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-extrabold text-lg transition-all shadow-lg shadow-indigo-200 inline-flex items-center justify-center gap-2.5 whitespace-nowrap"
              >
                <span>Book a Free Lesson</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <Link
                to="/programmes"
                className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-slate-100 text-slate-900 border border-slate-200 rounded-2xl font-extrabold text-lg transition-all whitespace-nowrap text-center"
              >
                Explore Programmes
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default AboutPage;
