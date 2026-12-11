import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Play, BookOpen, Users, Clock, Gift, Phone, Building2 } from 'lucide-react';
import { CONTACT } from '../constants';

interface HeroProps {
  onBookIntro: () => void;
  onExploreProgrammes: () => void;
  onStart: () => void;
  onStories: () => void;
  onExplorePartnerships?: () => void;
}

const Hero: React.FC<HeroProps> = ({
  onBookIntro,
  onExploreProgrammes,
  onStart,
  onStories,
  onExplorePartnerships,
}) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-24 px-4 sm:px-6 overflow-hidden bg-[#FAFAFB]">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-1/4 -right-1/4 w-full h-full bg-gradient-radial from-indigo-100/40 to-transparent rounded-full blur-[100px]" />
        <div className="absolute -bottom-1/4 -left-1/4 w-full h-full bg-gradient-radial from-blue-100/30 to-transparent rounded-full blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-7 text-center lg:text-left"
        >
          <motion.p
            variants={itemVariants}
            className="text-base sm:text-lg font-bold tracking-[0.08em] text-indigo-700 uppercase mb-5"
          >
            Jet Tutor by Jet Consults Academy · UK, Europe, USA &amp; Canada
          </motion.p>

          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.1] mb-6 tracking-tight text-balance"
          >
            Building Tomorrow&apos;s{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-br from-indigo-600 to-blue-600">
              Thinkers, Creators
            </span>{' '}
            and Innovators.
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-lg sm:text-xl text-slate-700 mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium"
          >
            Jet Tutor provides online STEM, Mathematics, Science, Coding and Early Literacy programmes for students in Grades 1–12, with Early Literacy for Pre-K–Grade 2—delivered live via Google Meet in 1-on-1 and small-group classes.
          </motion.p>

          {/* Primary & Secondary Conversion CTAs */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-4 mb-6"
          >
            <button
              type="button"
              onClick={onBookIntro}
              className="group px-8 py-4 sm:py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-extrabold text-base sm:text-lg transition-all duration-200 shadow-xl shadow-indigo-200 flex items-center justify-center gap-3 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <span>Book a Free Introductory Lesson</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              type="button"
              onClick={onExploreProgrammes}
              className="px-8 py-4 sm:py-5 bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 hover:border-indigo-200 rounded-2xl font-extrabold text-base sm:text-lg transition-all duration-200 shadow-sm flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <span>Explore Our Programmes</span>
            </button>
          </motion.div>

          {/* Quiet Tertiary Actions */}
          <motion.div
            variants={itemVariants}
            className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-3 text-base sm:text-lg font-bold text-slate-700 mb-10"
          >
            <a
              href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
                "Hello Jet Tutor! I saw your website and I'm interested in online tutoring for my child."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-emerald-700 hover:text-emerald-800 transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4" />
              <span>WhatsApp Us</span>
            </a>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onStart}
              className="hover:text-indigo-700 transition-colors whitespace-nowrap"
            >
              Get a Free Study Plan
            </button>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onStories}
              className="inline-flex items-center gap-1.5 hover:text-indigo-700 transition-colors whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Success Stories</span>
            </button>
            {onExplorePartnerships && (
              <>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onExplorePartnerships}
                  className="inline-flex items-center gap-1.5 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  <Building2 className="w-4 h-4" />
                  <span>School &amp; Partner Enquiries</span>
                </button>
              </>
            )}
          </motion.div>

          {/* Key Programme Structure Highlights */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-left">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h2 className="font-extrabold text-slate-900 text-lg sm:text-xl leading-snug">Grades 1–12 &amp; Early Literacy</h2>
                <p className="text-slate-700 text-base sm:text-[17px] mt-1.5 leading-relaxed font-medium">
                  STEM, Mathematics, Science (Physics, Chemistry, Biology), Coding, English &amp; Languages for Grades 1–12, plus Early Literacy (Pre-K–Grade 2).
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-left">
              <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="font-extrabold text-slate-900 text-lg sm:text-xl leading-snug">1-on-1 &amp; Small Groups (3–5)</h2>
                <p className="text-slate-700 text-base sm:text-[17px] mt-1.5 leading-relaxed font-medium">
                  Choose personalised one-on-one coaching or small classes of 3 to 5 students.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-left">
              <div className="w-11 h-11 rounded-xl bg-violet-50 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-violet-600" />
              </div>
              <div>
                <h2 className="font-extrabold text-slate-900 text-lg sm:text-xl leading-snug">8 Lessons/Month · 60 Mins</h2>
                <p className="text-slate-700 text-base sm:text-[17px] mt-1.5 leading-relaxed font-medium">
                  Consistent twice-weekly 60-minute live classes on Google Meet across timezones.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-left">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                <Gift className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h2 className="font-extrabold text-slate-900 text-lg sm:text-xl leading-snug">Free Introductory Lesson</h2>
                <p className="text-slate-700 text-base sm:text-[17px] mt-1.5 leading-relaxed font-medium">
                  Request a free 60-minute introductory session via WhatsApp—times are confirmed with you directly.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: 'easeOut', delay: 0.15 }}
          className="lg:col-span-5 relative"
        >
          <div className="relative aspect-[3/4] rounded-[3rem] overflow-hidden border-8 border-white shadow-2xl shadow-slate-200/60 bg-slate-900">
            <img
              src="/images/hero-tutoring.webp"
              alt="Student participating in a live online STEM and mathematics lesson with Jet Tutor"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/10 to-transparent" />

            <div className="absolute inset-0 p-8 flex flex-col justify-end">
              <p className="text-white text-lg font-bold leading-snug">
                Live Google Meet Lessons · Structured Academic &amp; Character Mentorship
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
