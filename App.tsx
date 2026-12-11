import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { initAnalytics, trackEvent } from './services/analytics';
import Navbar from './components/Navbar';
import PageMeta from './components/PageMeta';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ProgrammesPage from './pages/ProgrammesPage';
import PartnershipsPage from './pages/PartnershipsPage';
import SuccessStoriesPage from './pages/SuccessStoriesPage';
import ContactPage from './pages/ContactPage';
import WhatsAppEnquiryModal from './components/WhatsAppEnquiryModal';
import ConsultationForm from './components/ConsultationForm';
import RegistrationForm from './components/RegistrationForm';
import AdminDashboard from './components/AdminDashboard';
import { Mail, Phone } from 'lucide-react';
import { BRANDING, CONTACT } from './constants';
import { IntroLessonPrefill } from './types';

const PageTransition: React.FC<{ children: React.ReactNode; pageKey: string }> = ({ children, pageKey }) => (
  <motion.div
    key={pageKey}
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    className="w-full"
  >
    {children}
  </motion.div>
);

const RegisterRouteView: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const state = location.state as { preselectedSubjects?: string[] } | null;
  const queryProgramme = searchParams.get('programme');
  const initialSubjects =
    state?.preselectedSubjects && state.preselectedSubjects.length > 0
      ? state.preselectedSubjects
      : queryProgramme
      ? [queryProgramme]
      : undefined;

  return (
    <PageTransition pageKey="register">
      <PageMeta
        title="Enroll Now"
        description="Register your child for live online 1-on-1 or small-group tutoring with Jet Tutor by Jet Consults Academy across STEM, Mathematics, Science, Coding, Early Literacy, and Languages."
        path="/register"
      />
      <div className="py-24 sm:py-32 px-6 bg-[#FAFAFB] min-h-screen">
        <RegistrationForm onBack={onBack} initialSubjects={initialSubjects} />
      </div>
    </PageTransition>
  );
};

function App() {
  const navigate = useNavigate();
  const [introModalOpen, setIntroModalOpen] = useState(false);
  const [introModalPrefill, setIntroModalPrefill] = useState<IntroLessonPrefill | null>(null);

  useEffect(() => {
    initAnalytics();
  }, []);

  const openIntroModal = (prefill?: IntroLessonPrefill) => {
    trackEvent('intro_modal_open', { programme: prefill?.programme || 'unspecified' });
    setIntroModalPrefill(prefill ?? null);
    setIntroModalOpen(true);
  };

  const handleEnrollProgramme = (regKey: string) => {
    navigate(`/register?programme=${encodeURIComponent(regKey)}`, {
      state: { preselectedSubjects: [regKey] },
    });
  };

  const handleLegacyNavigate = (target: string) => {
    const routeMap: Record<string, string> = {
      home: '/',
      about: '/about',
      programs: '/programmes',
      programmes: '/programmes',
      partners: '/partnerships',
      partnerships: '/partnerships',
      stories: '/success-stories',
      booking: '/contact',
      contact: '/contact',
      consult: '/study-plan',
      register: '/register',
      admin: '/admin',
    };
    navigate(routeMap[target] || '/');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFB] selection:bg-indigo-600 selection:text-white font-sans antialiased text-slate-900 overflow-x-hidden flex flex-col">
      <ScrollToTop />
      <Navbar onBookFreeLesson={() => openIntroModal()} />

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <PageTransition pageKey="home">
                <HomePage onBookIntro={openIntroModal} />
              </PageTransition>
            }
          />
          <Route
            path="/about"
            element={
              <PageTransition pageKey="about">
                <AboutPage onBookIntro={openIntroModal} />
              </PageTransition>
            }
          />
          <Route
            path="/programmes"
            element={
              <PageTransition pageKey="programmes">
                <ProgrammesPage
                  onBookIntro={openIntroModal}
                  onEnrollProgramme={handleEnrollProgramme}
                />
              </PageTransition>
            }
          />
          <Route
            path="/partnerships"
            element={
              <PageTransition pageKey="partnerships">
                <PartnershipsPage />
              </PageTransition>
            }
          />
          <Route
            path="/success-stories"
            element={
              <PageTransition pageKey="success-stories">
                <SuccessStoriesPage onBookIntro={openIntroModal} />
              </PageTransition>
            }
          />
          <Route
            path="/contact"
            element={
              <PageTransition pageKey="contact">
                <ContactPage onBookIntro={openIntroModal} />
              </PageTransition>
            }
          />
          <Route path="/register" element={<RegisterRouteView onBack={() => navigate('/')} />} />
          <Route
            path="/study-plan"
            element={
              <PageTransition pageKey="study-plan">
                <PageMeta
                  title="Free Study Plan Consultation"
                  description="Generate a personalised learning roadmap for your child with Jet Tutor by Jet Consults Academy."
                  path="/study-plan"
                />
                <div className="py-24 sm:py-32 px-6 bg-[#FAFAFB] min-h-screen">
                  <ConsultationForm
                    onNavigate={handleLegacyNavigate}
                    onBookIntro={(prefill) => openIntroModal(prefill)}
                  />
                </div>
              </PageTransition>
            }
          />
          <Route
            path="/admin"
            element={
              <PageTransition pageKey="admin">
                <PageMeta
                  title="Staff Portal"
                  description="Admissions and partnerships management dashboard for Jet Tutor by Jet Consults Academy."
                  path="/admin"
                />
                <div className="bg-[#FAFAFB] min-h-screen pt-32">
                  <AdminDashboard />
                </div>
              </PageTransition>
            }
          />

          {/* Backward-Compatible Legacy Redirects */}
          <Route path="/stories" element={<Navigate to="/success-stories" replace />} />
          <Route path="/booking" element={<Navigate to="/contact" replace />} />
          <Route path="/consult" element={<Navigate to="/study-plan" replace />} />
          <Route path="/partners" element={<Navigate to="/partnerships" replace />} />
          <Route path="/programs" element={<Navigate to="/programmes" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Shared Footer */}
      <footer className="bg-slate-900 text-slate-200 pt-24 pb-14 px-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16 relative z-10">
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-4 mb-6 group">
              <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center p-2 shrink-0">
                <img
                  src={BRANDING.logoUrl}
                  alt={BRANDING.fullName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain invert grayscale brightness-200"
                />
              </div>
              <div>
                <span className="text-3xl font-black text-white tracking-tight block leading-none">{BRANDING.name}</span>
                <span className="text-sm font-bold text-indigo-200 tracking-wide block mt-1">{BRANDING.subtitle}</span>
              </div>
            </Link>
            <p className="text-slate-100 max-w-sm leading-relaxed font-normal text-lg mb-8">
              Online STEM, Mathematics, Science, Coding, and Early Literacy programmes for Grades 1–12 and Pre-K–Grade 2, serving families and educational partners across the UK, Europe, USA, and Canada.
            </p>
            <div className="space-y-4 mb-10">
              <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-4 text-slate-100 hover:text-white transition-colors group">
                <div className="w-11 h-11 rounded-2xl bg-slate-800 flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                  <Mail className="w-5 h-5 text-indigo-300 group-hover:text-white" />
                </div>
                <span className="font-bold text-base sm:text-lg">{CONTACT.email}</span>
              </a>
              <a
                href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent("Hello Jet Tutor! I'd like to know more about your tutoring programmes.")}`}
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
          </div>

          <div className="md:col-span-3 lg:col-start-7">
            <h4 className="font-black text-indigo-200 mb-6 uppercase text-sm sm:text-base tracking-[0.16em]">Explore Pages</h4>
            <ul className="space-y-4 text-base sm:text-lg font-bold">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Us', to: '/about' },
                { label: 'Programmes', to: '/programmes' },
                { label: 'Partnerships', to: '/partnerships' },
                { label: 'Success Stories', to: '/success-stories' },
                { label: 'Contact Us', to: '/contact' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="hover:text-indigo-300 transition-colors flex items-center gap-3"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-black text-indigo-200 mb-6 uppercase text-sm sm:text-base tracking-[0.16em]">Subjects</h4>
            <ul className="space-y-3.5 text-base font-bold text-slate-300">
              {[
                'Coding / Comp. Sci',
                'Mathematics',
                'Physics, Chemistry & Biology',
                'English & Early Literacy',
                'Yoruba & Igbo',
              ].map((subject) => (
                <li key={subject}>
                  <Link to="/programmes" className="hover:text-indigo-300 transition-colors block">
                    {subject}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-black text-indigo-200 mb-6 uppercase text-sm sm:text-base tracking-[0.16em]">Get Started</h4>
            <ul className="space-y-4 text-base sm:text-lg font-bold">
              <li>
                <button
                  type="button"
                  onClick={() => openIntroModal()}
                  className="hover:text-indigo-300 transition-colors text-left"
                >
                  Book a Free Lesson
                </button>
              </li>
              <li>
                <Link to="/register" className="hover:text-indigo-300 transition-colors block">
                  Enroll Now
                </Link>
              </li>
              <li>
                <Link to="/study-plan" className="hover:text-indigo-300 transition-colors block">
                  Get a Study Plan
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-indigo-300 transition-colors block">
                  Schedule a Call
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-slate-800/60 flex flex-col sm:flex-row justify-between items-center gap-6 text-base font-bold tracking-wide text-slate-200">
          <span>© {new Date().getFullYear()} {BRANDING.fullName}.</span>
          <div className="flex flex-wrap items-center gap-8">
            <button type="button" onClick={() => openIntroModal()} className="hover:text-white transition-colors">
              Book a Free Lesson
            </button>
            <Link to="/admin" className="text-slate-400 hover:text-white transition-colors text-sm">
              Staff Portal
            </Link>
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