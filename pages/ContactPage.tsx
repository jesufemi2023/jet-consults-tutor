import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, Globe, Mail, Phone, Sparkles, Building2 } from 'lucide-react';
import PageMeta from '../components/PageMeta';
import BookingCalendar from '../components/BookingCalendar';
import SectionHeader from '../components/ui/SectionHeader';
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
        description="Contact Jet Tutor by email or WhatsApp, request a free introductory lesson, or book a parent consultation call in your timezone."
        path="/contact"
      />

      <div className="bg-slate-50 min-h-screen pt-28 sm:pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Contact Channels Overview */}
          <div className="mb-12 sm:mb-14">
            <SectionHeader
              as="h1"
              kicker={`Contact ${BRANDING.name}`}
              title="Speak directly with our admissions & academic team."
              description="Whether you are a parent exploring tutoring for your child or an educator inquiring about partnerships, reach us directly via WhatsApp, email, or schedule a call below."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14 sm:mb-16">
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-5">
                  <Phone className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">WhatsApp Admissions</h2>
                <p className="text-slate-700 text-base leading-relaxed font-medium mb-6">
                  Fastest way to arrange your child&apos;s free 60-minute introductory lesson or confirm small-group availability.
                </p>
              </div>
              <div className="space-y-2.5">
                <a
                  href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
                    "Hello Jet Tutor! I'd like to ask about online tutoring for my child."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[46px] py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-base inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>Chat: {CONTACT.whatsappDisplay}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={() => onBookIntro()}
                  className="jt-btn-secondary w-full"
                >
                  Book a Free Lesson
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center mb-5">
                  <Mail className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">Email &amp; Partnerships</h2>
                <p className="text-slate-700 text-base leading-relaxed font-medium mb-6">
                  Send general parent questions, academic records, or school and institutional collaboration enquiries.
                </p>
              </div>
              <div className="space-y-2.5">
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="jt-btn-dark w-full text-sm sm:text-base"
                >
                  <span className="truncate">{CONTACT.email}</span>
                </a>
                <Link
                  to="/partnerships"
                  className="jt-btn-secondary w-full"
                >
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span>Partnership Enquiry Form</span>
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center mb-5">
                  <Globe className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">Timezone &amp; Planning</h2>
                <p className="text-slate-700 text-base leading-relaxed font-medium mb-6">
                  Serving families across the UK, Europe, USA, Canada, and Nigeria Monday–Sunday via Google Meet.
                </p>
              </div>
              <div className="space-y-2.5">
                <Link
                  to="/study-plan"
                  className="jt-btn-primary w-full"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Get a Free Study Plan</span>
                </Link>
                <Link
                  to="/register"
                  className="jt-btn-secondary w-full"
                >
                  <Calendar className="w-4 h-4 shrink-0" />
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
