import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, Globe, Mail, Phone, Sparkles, Building2 } from 'lucide-react';
import PageMeta from '../components/PageMeta';
import BookingCalendar from '../components/BookingCalendar';
import { BRANDING, CONTACT } from '../constants';
import { IntroLessonPrefill } from '../types';

interface ContactPageProps {
  onBookIntro: (prefill?: IntroLessonPrefill) => void;
}

const ContactPage: React.FC<ContactPageProps> = ({ onBookIntro }) => {
  const navigate = useNavigate();

  return (
    <>
      <PageMeta
        title="Contact Us & Schedule a Call"
        description="Contact Jet Tutor by Jet Consults Academy by email or WhatsApp, request a free introductory lesson, or book a parent consultation call in your timezone."
        path="/contact"
      />

      <div className="bg-[#FAFAFB] min-h-screen pt-28 sm:pt-32 pb-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          {/* Contact Channels Overview */}
          <div className="max-w-4xl mb-12 sm:mb-16">
            <p className="text-indigo-700 font-bold tracking-[0.14em] uppercase text-base sm:text-lg mb-4">
              Contact {BRANDING.fullName}
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.1] tracking-tight mb-5">
              Speak directly with our admissions &amp; academic team.
            </h1>
            <p className="text-lg sm:text-xl text-slate-700 font-medium leading-relaxed">
              Whether you are a parent exploring tutoring for your child or an educator inquiring about partnerships, reach us directly via WhatsApp, email, or schedule a call below.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 sm:mb-20">
            <div className="bg-white rounded-[2rem] p-7 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5">
                  <Phone className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 mb-2">WhatsApp Admissions</h2>
                <p className="text-slate-700 text-base sm:text-[17px] leading-relaxed font-medium mb-5">
                  Fastest way to arrange your child&apos;s free 60-minute introductory lesson or confirm small-group availability.
                </p>
              </div>
              <div className="space-y-3">
                <a
                  href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
                    "Hello Jet Tutor! I'd like to ask about online tutoring for my child."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-5 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-xl font-extrabold text-base inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Chat: {CONTACT.whatsappDisplay}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => onBookIntro()}
                  className="w-full py-3 px-5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl font-bold text-base transition-colors"
                >
                  Book a Free Lesson
                </button>
              </div>
            </div>

            <div className="bg-white rounded-[2rem] p-7 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5">
                  <Mail className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 mb-2">Email &amp; Partnerships</h2>
                <p className="text-slate-700 text-base sm:text-[17px] leading-relaxed font-medium mb-5">
                  Send general parent questions, academic records, or school and institutional collaboration enquiries.
                </p>
              </div>
              <div className="space-y-3">
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="w-full py-3.5 px-5 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl font-extrabold text-base inline-flex items-center justify-center gap-2 transition-colors break-all"
                >
                  <span>{CONTACT.email}</span>
                </a>
                <Link
                  to="/partnerships"
                  className="w-full py-3 px-5 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl font-bold text-base inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Building2 className="w-4 h-4" />
                  <span>Partnership Enquiry Form</span>
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-[2rem] p-7 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-5">
                  <Globe className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 mb-2">Timezone &amp; Planning</h2>
                <p className="text-slate-700 text-base sm:text-[17px] leading-relaxed font-medium mb-5">
                  Serving families across the UK, Europe, USA, Canada, and Nigeria Monday–Sunday via Google Meet.
                </p>
              </div>
              <div className="space-y-3">
                <Link
                  to="/study-plan"
                  className="w-full py-3.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-extrabold text-base inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Get a Free Study Plan</span>
                </Link>
                <Link
                  to="/register"
                  className="w-full py-3 px-5 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl font-bold text-base inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Proceed to Enrollment</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Consultation Call Booking Calendar */}
          <BookingCalendar onBack={() => navigate('/')} embedded />
        </div>
      </div>
    </>
  );
};

export default ContactPage;
