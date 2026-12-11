import React from 'react';
import { ArrowRight, Calendar, Phone, CheckCircle2 } from 'lucide-react';
import { CONTACT } from '../constants';

interface IntroLessonOfferProps {
  onBookIntro: () => void;
  onBookCall: () => void;
}

const IntroLessonOffer: React.FC<IntroLessonOfferProps> = ({ onBookIntro, onBookCall }) => {
  return (
    <section id="free-intro" className="py-20 sm:py-28 bg-[#0F172A] px-4 sm:px-6 relative overflow-hidden scroll-mt-20">
      <div className="absolute top-0 right-0 w-[36rem] h-[36rem] bg-indigo-600 rounded-full mix-blend-screen filter blur-[120px] opacity-20 pointer-events-none translate-x-1/3 -translate-y-1/3" />

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16 relative z-10">
        <div className="text-center lg:text-left max-w-2xl">
          <p className="text-base font-bold tracking-[0.14em] text-indigo-200 uppercase mb-5">
            Free Introductory Lesson · Grades 1–12 &amp; Early Literacy (Ages 4–8)
          </p>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-6 leading-[1.12] text-balance">
            Start with one free 60-minute introductory lesson.
          </h2>
          <p className="text-slate-100 font-medium text-lg sm:text-xl leading-relaxed mb-8">
            Let your child experience a live Google Meet session before committing to a monthly plan. Send your request via WhatsApp—our team confirms a time in your timezone and reviews the best 1-on-1 or small-group (3–5 students) fit before anything is booked.
          </p>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left text-base sm:text-lg text-slate-100 font-medium">
            {[
              '1 free 60-minute live lesson',
              'No payment card required to request',
              'UK, Europe, USA & Canada timezone friendly',
              'Times confirmed directly on WhatsApp',
            ].map((point) => (
              <li key={point} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="shrink-0 flex flex-col items-stretch gap-4 w-full lg:w-auto lg:min-w-[340px]">
          <button
            type="button"
            onClick={onBookIntro}
            className="w-full px-6 sm:px-8 py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-extrabold text-lg transition-all shadow-2xl shadow-indigo-950/50 flex items-center justify-center gap-3 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>Book a Free Introductory Lesson</span>
            <ArrowRight className="w-5 h-5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onBookCall}
            className="w-full px-6 sm:px-8 py-4 bg-white/10 hover:bg-white/15 text-white border border-white/20 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-3 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Calendar className="w-5 h-5 shrink-0" />
            <span>Schedule a Call Instead</span>
          </button>

          <a
            href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
              "Hello Jet Tutor! I'd like to ask about your online tutoring programmes for my child."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full px-6 sm:px-8 py-4 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-2xl font-extrabold text-lg transition-all flex items-center justify-center gap-3 shadow-xl shadow-emerald-950/30 text-center"
          >
            <Phone className="w-5 h-5 fill-current shrink-0" />
            <span>Chat Directly on WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default IntroLessonOffer;
