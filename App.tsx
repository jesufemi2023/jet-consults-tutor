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
        description="Register your child for live online 1-on-1 or small-group tutoring with Jet Tutor across STEM, Mathematics, Science, Coding, Early Literacy, and Languages."
        path="/register"
      />
      <div className="bg-slate-50 min-h-screen pb-16">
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
    <div className="min-h-screen bg-slate-50 selection:bg-indigo-700 selection:text-white font-sans antialiased text-slate-900 overflow-x-hidden flex flex-col">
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
                  description="Generate a personalised learning roadmap for your child with Jet Tutor."
                  path="/study-plan"
                />
                <div className="pt-28 pb-20 px-4 sm:px-6 bg-slate-50 min-h-screen">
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
                  description="Admissions and partnerships management dashboard for Jet Tutor."
                  path="/admin"
                />
                <div className="bg-slate-50 min-h-screen pt-20">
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
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-200 pt-16 sm:pt-20 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3.5 mb-5 group">
              <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center p-2 shrink-0 border border-indigo-500/40">
                <img
                  src={BRANDING.logoUrl}
                  alt={BRANDING.fullName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain invert grayscale brightness-200"
                />
              </div>
              <div>
                <span className="text-2xl font-extrabold text-white tracking-tight block leading-none">{BRANDING.name}</span>
              </div>
            </Link>
            <p className="text-slate-300 max-w-sm leading-relaxed text-sm sm:text-base mb-7">
              Online STEM, Mathematics, Science, Coding, and Early Literacy programmes for Grades 1–12 and Pre-K–Grade 2, operated by {BRANDING.parentOrg} for families and educational partners across the UK, Europe, USA, and Canada.
            </p>
            <div className="space-y-3">
              <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-3.5 text-slate-200 hover:text-white transition-colors group">
                <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700/80 flex items-center justify-center group-hover:bg-indigo-600 group-hover:border-indigo-500 transition-colors shrink-0">
                  <Mail className="w-4 h-4 text-indigo-300 group-hover:text-white" />
                </div>
                <span className="font-semibold text-sm sm:text-base">{CONTACT.email}</span>
              </a>
              <a
                href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent("Hello Jet Tutor! I'd like to know more about your tutoring programmes.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3.5 text-slate-200 hover:text-white transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700/80 flex items-center justify-center group-hover:bg-emerald-600 group-hover:border-emerald-500 transition-colors shrink-0">
                  <Phone className="w-4 h-4 text-emerald-300 group-hover:text-white" />
                </div>
                <span className="font-semibold text-sm sm:text-base">{CONTACT.whatsappDisplay} (WhatsApp)</span>
              </a>
            </div>
          </div>

          <div className="md:col-span-3 lg:col-start-7">
            <h4 className="font-bold text-slate-400 mb-4 uppercase text-xs tracking-[0.14em]">Explore Pages</h4>
            <ul className="space-y-2.5 text-sm sm:text-base font-medium text-slate-200">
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
                    className="hover:text-indigo-300 transition-colors inline-block py-0.5"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-bold text-slate-400 mb-4 uppercase text-xs tracking-[0.14em]">Subjects</h4>
            <ul className="space-y-2.5 text-sm sm:text-base font-medium text-slate-300">
              {[
                'Coding / Comp. Sci',
                'Mathematics',
                'Physics, Chemistry & Biology',
                'English & Early Literacy',
                'Yoruba & Igbo',
              ].map((subject) => (
                <li key={subject}>
                  <Link to="/programmes" className="hover:text-indigo-300 transition-colors inline-block py-0.5">
                    {subject}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-bold text-slate-400 mb-4 uppercase text-xs tracking-[0.14em]">Get Started</h4>
            <ul className="space-y-2.5 text-sm sm:text-base font-medium text-slate-200">
              <li>
                <button
                  type="button"
                  onClick={() => openIntroModal()}
                  className="hover:text-indigo-300 transition-colors text-left py-0.5"
                >
                  Book a Free Lesson
                </button>
              </li>
              <li>
                <Link to="/register" className="hover:text-indigo-300 transition-colors inline-block py-0.5">
                  Enroll Now
                </Link>
              </li>
              <li>
                <Link to="/study-plan" className="hover:text-indigo-300 transition-colors inline-block py-0.5">
                  Get a Study Plan
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-indigo-300 transition-colors inline-block py-0.5">
                  Schedule a Call
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-14 pt-8 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm font-medium text-slate-400">
          <span>© {new Date().getFullYear()} {BRANDING.name} · {BRANDING.parentOrg}.</span>
          <div className="flex flex-wrap items-center gap-6">
            <button type="button" onClick={() => openIntroModal()} className="hover:text-white transition-colors">
              Book a Free Lesson
            </button>
            <Link to="/admin" className="hover:text-white transition-colors">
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