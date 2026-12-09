import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Play, BookOpen, Users, Clock, Gift, Phone } from 'lucide-react';
import { CONTACT } from '../constants';

const HERO_IMAGES = [
  {
    url: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=90",
    alt: "Students collaborative learning"
  },
  {
    url: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=90",
    alt: "STEM education and discovery"
  },
  {
    url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=90",
    alt: "Engaged online learning interaction"
  },
  {
    url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=90",
    alt: "Technical mastery and coding excellence"
  },
  {
    url: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=90",
    alt: "Advanced academic study and research"
  },
  {
    url: "https://images.unsplash.com/photo-1516534775068-ba3e7458af70?auto=format&fit=crop&w=1200&q=90",
    alt: "Personalized 1-on-1 mentorship session"
  },
  {
    url: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=90",
    alt: "Collaborative academic achievement"
  }
];

interface HeroProps {
  onBookIntro: () => void;
  onExploreProgrammes: () => void;
  onStart: () => void;
  onStories: () => void;
}

const Hero: React.FC<HeroProps> = ({
  onBookIntro,
  onExploreProgrammes,
  onStart,
  onStories,
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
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
            className="text-base sm:text-lg font-bold tracking-[0.1em] text-indigo-700 uppercase mb-6"
          >
            Online Tutoring · Grades 1–12 &amp; Early Literacy (Ages 4–8) · UK, Europe, USA &amp; Canada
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
            Give your child the confidence and skills to thrive in a technology-driven world through engaging online STEM, coding and academic tutoring.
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
            className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-3 text-base sm:text-lg font-bold text-slate-700 mb-10"
          >
            <a
              href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
                "Hello JetTutor! I saw your website and I'm interested in online tutoring for my child."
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
          </motion.div>

          {/* Key Programme Structure Highlights */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-left">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h2 className="font-extrabold text-slate-900 text-lg sm:text-xl leading-snug">Grades 1–12 (+ Ages 4–8 Literacy)</h2>
                <p className="text-slate-700 text-base sm:text-[17px] mt-1.5 leading-relaxed font-medium">
                  Coding, STEM, Math, English, Physics, Chemistry, Biology &amp; Languages for Grades 1–12, plus Early Literacy for Ages 4–8.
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
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
          className="lg:col-span-5 relative"
        >
          <div className="relative aspect-[4/5] rounded-[3rem] overflow-hidden border-8 border-white shadow-2xl shadow-slate-200/60 bg-slate-900">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentImageIndex}
                src={HERO_IMAGES[currentImageIndex].url}
                alt={HERO_IMAGES[currentImageIndex].alt}
                referrerPolicy="no-referrer"
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
                className="absolute inset-0 w-full h-full object-cover"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />

            <div className="absolute inset-0 p-8 flex flex-col justify-end">
              <p className="text-white text-lg font-bold mb-3">
                Live Google Meet Lessons · Structured Academic &amp; Character Mentorship
              </p>
              <div className="flex gap-2">
                {HERO_IMAGES.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1 rounded-full transition-all duration-500 ${
                      idx === currentImageIndex ? 'w-10 bg-white' : 'w-3 bg-white/40'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
