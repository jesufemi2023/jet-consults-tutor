import React from 'react';
import { ArrowRight, Calendar, Phone, CheckCircle2 } from 'lucide-react';
import { CONTACT } from '../constants';

interface IntroLessonOfferProps {
  onBookIntro: () => void;
  onBookCall: () => void;
}

const IntroLessonOffer: React.FC<IntroLessonOfferProps> = ({ onBookIntro, onBookCall }) => {
  return (
    <section id="free-intro" className="py-16 sm:py-24 bg-slate-50 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <p className="text-xs sm:text-sm font-bold tracking-[0.12em] text-indigo-200 uppercase mb-4">
              Free Introductory Lesson · Grades 1–12 &amp; Early Literacy (Ages 4–8)
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-5 leading-[1.12] text-balance">
              Start with one free 60-minute introductory lesson.
            </h2>
            <p className="text-slate-200 font-normal text-base sm:text-lg leading-relaxed mb-7">
              Let your child experience a live Google Meet session before committing to a monthly plan. Send your request via WhatsApp—our team confirms a time in your timezone and reviews the best 1-on-1 or small-group (3–5 students) fit before anything is booked.
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left text-sm sm:text-base text-slate-100 font-medium">
              {[
                '1 free 60-minute live lesson',
                'No payment card required to request',
                'UK, Europe, USA & Canada timezone friendly',
                'Times confirmed directly on WhatsApp',
              ].map((point) => (
                <li key={point} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 flex flex-col items-stretch gap-3.5 w-full">
            <button
              type="button"
              onClick={onBookIntro}
              className="w-full min-h-[50px] px-6 py-3.5 bg-white hover:bg-indigo-50 text-slate-900 rounded-xl font-bold text-base transition-colors inline-flex items-center justify-center gap-2.5 whitespace-nowrap"
            >
              <span>Book a Free Introductory Lesson</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onBookCall}
              className="w-full min-h-[48px] px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded-xl font-bold text-base transition-colors inline-flex items-center justify-center gap-2.5 whitespace-nowrap"
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Schedule a Call Instead</span>
            </button>

            <a
              href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
                "Hello Jet Tutor! I'd like to ask about your online tutoring programmes for my child."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-base transition-colors inline-flex items-center justify-center gap-2.5 whitespace-nowrap"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span>Chat Directly on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default IntroLessonOffer;
