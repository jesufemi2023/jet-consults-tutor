
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { initAnalytics, trackEvent } from './services/analytics';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import ProgramsSection from './components/ProgramsSection';
import FormatComparison from './components/FormatComparison';
import HowItWorks from './components/HowItWorks';
import IntroLessonOffer from './components/IntroLessonOffer';
import WhatsAppEnquiryModal from './components/WhatsAppEnquiryModal';
import ConsultationForm from './components/ConsultationForm';
import RegistrationForm from './components/RegistrationForm';
import FounderProfile from './components/TeacherProfiles';
import SuccessStories from './components/SuccessStories';
import SuccessStoriesSlider from './components/SuccessStoriesSlider';
import BookingCalendar from './components/BookingCalendar';
import AdminDashboard from './components/AdminDashboard';
import { Mail, Phone, ArrowRight, Star, Play } from 'lucide-react';
import { BRANDING, CONTACT } from './constants';
import { IntroLessonPrefill } from './types';

type Page = 'home' | 'consult' | 'stories' | 'booking' | 'register' | 'admin';

const PageTransition: React.FC<{ children: React.ReactNode; pageKey: string }> = ({ children, pageKey }) => (
  <motion.div
    key={pageKey}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    className="w-full"
  >
    {children}
  </motion.div>
);

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [introModalOpen, setIntroModalOpen] = useState(false);
  const [introModalPrefill, setIntroModalPrefill] = useState<IntroLessonPrefill | null>(null);
  const [preselectedSubjects, setPreselectedSubjects] = useState<string[] | undefined>(undefined);

  useEffect(() => {
    initAnalytics();
  }, []);

  const openIntroModal = (prefill?: IntroLessonPrefill) => {
    trackEvent('intro_modal_open', { programme: prefill?.programme || 'unspecified' });
    setIntroModalPrefill(prefill ?? null);
    setIntroModalOpen(true);
  };

  const handleNavigate = (page: Page, anchor?: string) => {
    if (page === 'register') {
      setPreselectedSubjects(undefined);
    }
    setCurrentPage(page);
    if (anchor) {
      setTimeout(() => {
        const el = document.getElementById(anchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 350);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToSection = (id: string) => {
    if (currentPage !== 'home') {
      handleNavigate('home', id);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleEnrollProgramme = (regKey: string) => {
    setPreselectedSubjects([regKey]);
    setCurrentPage('register');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'home':
        return (
          <PageTransition pageKey="home">
            <Hero
              onBookIntro={() => openIntroModal()}
              onExploreProgrammes={() => scrollToSection('programs')}
              onStart={() => handleNavigate('consult')}
              onStories={() => handleNavigate('stories')}
            />

            <Features />

            <ProgramsSection
              onBookIntro={(prefill) => openIntroModal(prefill)}
              onEnrollProgramme={handleEnrollProgramme}
            />

            <FormatComparison onBookIntro={(prefill) => openIntroModal(prefill)} />

            <HowItWorks />

            <IntroLessonOffer
              onBookIntro={() => openIntroModal()}
              onBookCall={() => handleNavigate('booking')}
            />

            {/* Mission Section */}
            <section className="py-20 sm:py-28 bg-white px-6 relative overflow-hidden">
              <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16 lg:gap-24 relative z-10">
                <div className="flex-1 w-full relative">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    className="relative group"
                  >
                    <div className="absolute -inset-6 bg-indigo-50 rounded-[4rem] rotate-2 group-hover:rotate-1 transition-transform duration-700" />
                    <img
                      src="https://images.unsplash.com/photo-1571260899304-425eee4c7efc?auto=format&fit=crop&w=1200&q=90"
                      alt="Student engaged in focused online tutoring session"
                      referrerPolicy="no-referrer"
                      className="relative rounded-[3rem] shadow-2xl border-8 border-white object-cover aspect-[4/5] sm:aspect-auto w-full transform group-hover:-translate-y-1 transition-transform duration-500"
                    />
                  </motion.div>
                </div>
                <div className="flex-1 space-y-10">
                  <div>
                    <h2 className="text-base font-black text-indigo-700 uppercase tracking-[0.16em] mb-6 flex items-center gap-4">
                      <span className="w-12 h-px bg-indigo-300" />
                      Our Philosophy
                    </h2>
                    <h3 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.1] tracking-tight">
                      Beyond the <br />
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500 italic">classroom.</span>
                    </h3>
                  </div>
                  <p className="text-lg sm:text-xl text-slate-700 leading-relaxed font-normal">
                    We believe true excellence comes from a balanced heart and mind. Our structured tutoring and mentorship help Grades 1–12 students manage study stress, build confidence, and develop consistent academic discipline.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="group p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 hover:border-indigo-100 transition-all duration-300">
                      <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-indigo-600 mb-6 shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all">
                        <Star className="w-7 h-7" />
                      </div>
                      <h4 className="font-black text-slate-900 text-xl sm:text-2xl mb-3 tracking-tight">Mentorship</h4>
                      <p className="text-slate-700 font-medium leading-relaxed text-base sm:text-lg">Personalised guidance tailored to your child&apos;s grade and learning style.</p>
                    </div>
                    <div className="group p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 hover:border-blue-100 transition-all duration-300">
                      <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-blue-600 mb-6 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                        <Play className="w-7 h-7 fill-current ml-0.5" />
                      </div>
                      <h4 className="font-black text-slate-900 text-xl sm:text-2xl mb-3 tracking-tight">Foundations</h4>
                      <p className="text-slate-700 font-medium leading-relaxed text-base sm:text-lg">Fixing gaps and building core STEM, coding, and literacy mastery.</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <FounderProfile />

            <SuccessStoriesSlider onViewAll={() => handleNavigate('stories')} />

            {/* Final Conversion CTA Section */}
            <section className="py-20 sm:py-28 px-4 sm:px-6 bg-white">
              <div className="max-w-7xl mx-auto rounded-[3rem] sm:rounded-[4rem] bg-slate-900 relative overflow-hidden shadow-2xl shadow-indigo-100/30">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-blue-600/20" />
                <div className="relative z-10 p-10 sm:p-20 lg:p-24 text-center max-w-4xl mx-auto">
                  <p className="text-base font-bold uppercase tracking-[0.14em] text-indigo-200 mb-5">
                    Grades 1–12 &amp; Early Literacy (Ages 4–8) · 8 Monthly 60-Minute Lessons
                  </p>
                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-4xl sm:text-6xl font-black text-white mb-8 tracking-tight leading-[1.1] text-balance"
                  >
                    Give your child a confident academic edge.
                  </motion.h2>
                  <p className="text-lg sm:text-xl text-slate-100 mb-10 leading-relaxed max-w-2xl mx-auto font-normal">
                    Request your free 60-minute introductory lesson via WhatsApp (times confirmed personally with you) or start registration for a monthly 1-on-1 or small-group (3–5 students) plan.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
                    <button
                      type="button"
                      onClick={() => openIntroModal()}
                      className="w-full sm:w-auto px-10 py-5 bg-white text-slate-900 rounded-2xl font-black text-lg hover:bg-indigo-50 transition-all duration-200 shadow-xl shadow-black/20 inline-flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <span>Book a Free Introductory Lesson</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate('register')}
                      className="w-full sm:w-auto px-10 py-5 bg-white/10 text-white border border-white/25 rounded-2xl font-black text-lg hover:bg-white/15 transition-all duration-200 whitespace-nowrap"
                    >
                      Enroll Now
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </PageTransition>
        );
      case 'stories':
        return (
          <PageTransition pageKey="stories">
            <div className="bg-white min-h-screen">
              <SuccessStories 
                onBack={() => handleNavigate('home')} 
                onEnroll={() => handleNavigate('register')}
              />
            </div>
          </PageTransition>
        );
      case 'consult':
        return (
          <PageTransition pageKey="consult">
            <div className="py-24 sm:py-32 px-6 bg-[#FAFAFB] min-h-screen">
              <ConsultationForm
                onNavigate={handleNavigate}
                onBookIntro={(prefill) => openIntroModal(prefill)}
              />
            </div>
          </PageTransition>
        );
      case 'register':
        return (
          <PageTransition pageKey="register">
            <div className="py-24 sm:py-32 px-6 bg-[#FAFAFB] min-h-screen">
              <RegistrationForm
                onBack={() => handleNavigate('home')}
                initialSubjects={preselectedSubjects}
              />
            </div>
          </PageTransition>
        );
      case 'booking':
        return (
          <PageTransition pageKey="booking">
            <div className="py-24 sm:py-32 px-6 bg-[#FAFAFB] min-h-screen">
              <BookingCalendar onBack={() => handleNavigate('home')} />
            </div>
          </PageTransition>
        );
      case 'admin':
        return (
          <PageTransition pageKey="admin">
            <div className="bg-[#FAFAFB] min-h-screen pt-32">
              <AdminDashboard />
            </div>
          </PageTransition>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFB] selection:bg-indigo-600 selection:text-white font-sans antialiased text-slate-900 overflow-x-hidden">
      <Navbar onNavigate={handleNavigate} currentPage={currentPage} />
      <main>
        <AnimatePresence mode="wait">
          {renderContent()}
        </AnimatePresence>
      </main>
      
      {/* Footer */}
      <footer className="bg-slate-900 text-slate-200 pt-24 pb-14 px-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-20 relative z-10">
          <div className="md:col-span-5">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center p-2">
                <img
                  src={BRANDING.logoUrl}
                  alt={BRANDING.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain invert grayscale brightness-200"
                />
              </div>
              <span className="text-3xl font-black text-white tracking-tightest">{BRANDING.name}</span>
            </div>
            <p className="text-slate-100 max-w-sm leading-relaxed font-normal text-lg mb-8">
              Online STEM, coding, academic, and language tutoring for Grades 1–12, plus Early Literacy (Ages 4–8), serving families across the UK, Europe, USA, and Canada.
            </p>
            <div className="space-y-4 mb-10">
              <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-4 text-slate-100 hover:text-white transition-colors group">
                <div className="w-11 h-11 rounded-2xl bg-slate-800 flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                  <Mail className="w-5 h-5 text-indigo-300 group-hover:text-white" />
                </div>
                <span className="font-bold text-base sm:text-lg">{CONTACT.email}</span>
              </a>
              <a
                href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent("Hello JetTutor! I'd like to know more about your tutoring programmes.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 text-slate-100 hover:text-white transition-colors group"
              >
                <div className="w-11 h-11 rounded-2xl bg-slate-800 flex items-center justify-center group-hover:bg-[#25D366] transition-colors">
                  <Phone className="w-5 h-5 text-emerald-300 group-hover:text-white" />
                </div>
                <span className="font-bold text-base sm:text-lg">{CONTACT.whatsappDisplay} (WhatsApp)</span>
              </a>
            </div>
            <div className="flex gap-3">
              <a
                href={`mailto:${CONTACT.email}`}
                aria-label="Email JetTutor"
                className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-200 hover:bg-white hover:text-slate-900 transition-all"
              >
                <Mail className="w-5 h-5" />
              </a>
              <a
                href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent("Hello JetTutor! I'd like to enquire about online tutoring.")}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp JetTutor"
                className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-200 hover:bg-[#25D366] hover:text-white transition-all"
              >
                <Phone className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div className="md:col-span-3 lg:col-start-8">
            <h4 className="font-black text-indigo-200 mb-6 uppercase text-sm sm:text-base tracking-[0.16em]">Programmes</h4>
            <ul className="space-y-4 text-base sm:text-lg font-bold">
              {[
                'Coding / Comp. Sci',
                'Math (Grades 1–9)',
                'Advanced Mathematics',
                'English (Grades 1–9)',
                'Physics, Chemistry & Biology',
                'Early Literacy (Ages 4–8)',
                'Yoruba & Igbo Languages',
              ].map((p) => (
                <li key={p}>
                  <button
                    type="button"
                    onClick={() => handleNavigate('home', 'programs')}
                    className="hover:text-indigo-300 transition-colors flex items-center gap-3 text-left"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
                    <span>{p}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-black text-indigo-200 mb-6 uppercase text-sm sm:text-base tracking-[0.16em]">Company</h4>
            <ul className="space-y-4 text-base sm:text-lg font-bold">
              {[
                { label: 'Our Values', id: 'values' },
                { label: 'Founder Profile', id: 'teachers' },
                { label: 'How It Works', id: 'how-it-works' },
                { label: 'Success Stories', page: 'stories' },
              ].map((l) => (
                <li key={l.label}>
                  <button
                    type="button"
                    onClick={() => (l.page ? handleNavigate(l.page as Page) : handleNavigate('home', l.id))}
                    className="hover:text-indigo-300 transition-colors text-left"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-black text-indigo-200 mb-6 uppercase text-sm sm:text-base tracking-[0.16em]">Support</h4>
            <ul className="space-y-4 text-base sm:text-lg font-bold">
              <li>
                <button
                  type="button"
                  onClick={() => openIntroModal()}
                  className="hover:text-indigo-300 transition-colors text-left"
                >
                  Free Intro Lesson
                </button>
              </li>
              {[
                { label: 'Book a Call', page: 'booking' },
                { label: 'Enroll Now', page: 'register' },
                { label: 'Admin Login', page: 'admin' },
              ].map((l) => (
                <li key={l.label}>
                  <button
                    type="button"
                    onClick={() => handleNavigate(l.page as Page)}
                    className="hover:text-indigo-300 transition-colors text-left"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-slate-800/60 flex flex-col sm:flex-row justify-between items-center gap-6 text-base font-bold tracking-wide text-slate-200">
          <span>© {new Date().getFullYear()} {BRANDING.name}.</span>
          <div className="flex gap-8">
            <button type="button" onClick={() => openIntroModal()} className="hover:text-white transition-colors">
              Book Free Intro Lesson
            </button>
          </div>
        </div>
      </footer>

      <WhatsAppEnquiryModal
        isOpen={introModalOpen}
        onClose={() => setIntroModalOpen(false)}
        prefill={introModalPrefill}
      />
    </div>
  );
}

export default App;