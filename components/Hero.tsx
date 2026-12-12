import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Users, Clock, Gift, Phone } from 'lucide-react';
import { BRANDING, CONTACT } from '../constants';

interface HeroProps {
  onBookIntro: () => void;
  onExploreProgrammes: () => void;
  onStart: () => void;
  onStories: () => void;
  onExplorePartnerships?: () => void;
}

const HERO_PILLARS = [
  {
    title: 'Grades 1–12 & Early Literacy',
    detail: 'STEM, Mathematics, Science, Coding, English & Languages (Grades 1–12), plus Early Literacy (Pre-K–Grade 2).',
    icon: BookOpen,
  },
  {
    title: '1-on-1 & Small Groups (3–5)',
    detail: 'Personalised one-on-one instruction or small peer cohorts capped strictly at 3 to 5 students.',
    icon: Users,
  },
  {
    title: '8 Lessons/Month · 60 Mins',
    detail: 'Twice-weekly live Google Meet instruction scheduled smoothly around UK, European, US & Canadian timezones.',
    icon: Clock,
  },
  {
    title: 'Free 60-Min Intro Lesson',
    detail: 'Request an introductory session on WhatsApp first—lesson times are confirmed with you directly.',
    icon: Gift,
  },
];

const Hero: React.FC<HeroProps> = ({
  onBookIntro,
  onExploreProgrammes,
  onStart,
  onExplorePartnerships,
}) => {
  return (
    <section className="pt-28 pb-14 sm:pt-32 sm:pb-20 bg-slate-50 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Two-Column Focal Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <p className="text-sm sm:text-base font-bold tracking-[0.06em] uppercase text-indigo-700 mb-4">
              {BRANDING.name} · UK, Europe, USA &amp; Canada
            </p>

            <h1 className="text-[clamp(2.125rem,3.6vw,3.375rem)] font-extrabold text-slate-900 leading-[1.12] tracking-tight mb-6 text-balance">
              Building Tomorrow&apos;s{' '}
              <span className="text-indigo-700">Thinkers, Creators</span> and Innovators.
            </h1>

            <p className="text-lg sm:text-xl text-slate-700 font-medium leading-relaxed max-w-2xl mx-auto lg:mx-0 mb-8">
              We align our live Google Meet lessons with each student&apos;s school curriculum and syllabus—reinforcing classroom learning, filling knowledge gaps, and building confidence across STEM, Mathematics, Science, Coding, and Early Literacy (Grades 1–12 &amp; Pre-K–Grade 2).
            </p>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center lg:justify-start gap-3 mb-6">
              <button
                type="button"
                onClick={onBookIntro}
                className="min-h-[52px] px-6 py-3.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl font-bold text-base sm:text-lg transition-colors inline-flex items-center justify-center gap-2.5 whitespace-nowrap shadow-sm"
              >
                <span>Book a Free Lesson</span>
                <ArrowRight className="w-5 h-5 shrink-0" />
              </button>

              <Link
                to="/register"
                className="min-h-[52px] px-6 py-3.5 bg-slate-900 hover:bg-indigo-700 text-white rounded-xl font-bold text-base sm:text-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Enroll Now</span>
              </Link>

              <button
                type="button"
                onClick={onExploreProgrammes}
                className="min-h-[52px] px-5 py-3.5 bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 rounded-xl font-bold text-base sm:text-lg transition-colors inline-flex items-center justify-center whitespace-nowrap"
              >
                <span>Explore Programmes</span>
              </button>
            </div>

            {/* Quiet Secondary Links */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-2 text-base font-semibold text-slate-700">
              <a
                href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
                  "Hello Jet Tutor! I saw your website and I'm interested in online tutoring for my child."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-emerald-700 hover:text-emerald-800 transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>WhatsApp Admissions</span>
              </a>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onStart}
                className="hover:text-indigo-700 transition-colors whitespace-nowrap"
              >
                Get a Free Study Plan
              </button>
              {onExplorePartnerships && (
                <>
                  <span className="text-slate-300" aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={onExplorePartnerships}
                    className="hover:text-indigo-700 transition-colors whitespace-nowrap"
                  >
                    School &amp; Partner Enquiries
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Media Carrier */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/4.3] rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 shadow-sm">
              <img
                src="/images/hero-tutoring.webp"
                alt="Student participating in a live online STEM and mathematics lesson with Jet Tutor"
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="text-sm font-bold uppercase tracking-wider text-indigo-200 mb-1.5">
                  Live Google Meet Tuition
                </p>
                <p className="text-white text-base sm:text-lg font-bold leading-snug">
                  Structured academic instruction &amp; character mentorship tailored to international school curricula.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Structure Strip Below Hero Split */}
        <div className="mt-12 sm:mt-14 pt-10 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HERO_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="bg-white rounded-2xl p-6 border border-slate-200/90 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="font-bold text-slate-900 text-lg leading-snug mb-2">
                    {pillar.title}
                  </h2>
                  <p className="text-slate-700 text-base leading-relaxed font-medium">
                    {pillar.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Hero;
