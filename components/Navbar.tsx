import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { BRANDING } from '../constants';
import { Menu, X, Calendar, UserPlus, ArrowRight } from 'lucide-react';

interface NavbarProps {
  onBookFreeLesson: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About Us', end: false },
  { to: '/programmes', label: 'Programmes', end: false },
  { to: '/partnerships', label: 'Partnerships', end: false },
  { to: '/success-stories', label: 'Success Stories', end: false },
  { to: '/contact', label: 'Contact Us', end: false },
] as const;

const Navbar: React.FC<NavbarProps> = ({ onBookFreeLesson }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);

  return (
    <nav
      aria-label="Primary navigation"
      className={`fixed top-0 w-full z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-xl border-b border-slate-200/70 py-3 shadow-sm'
          : 'bg-[#FAFAFB]/90 backdrop-blur-md py-4 border-b border-slate-200/30'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 gap-3">
          {/* Brand Logo & Name */}
          <Link
            to="/"
            id="branding-logo"
            className="flex items-center gap-3 cursor-pointer group shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-2xl p-1"
          >
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0">
              <div className="absolute inset-0 bg-indigo-600 rounded-2xl rotate-6 group-hover:rotate-0 transition-transform duration-500 shadow-lg shadow-indigo-200/50" />
              <div className="absolute inset-0 bg-white rounded-2xl group-hover:rotate-3 transition-transform duration-500 border border-slate-100" />
              <img
                src={BRANDING.logoUrl}
                alt={BRANDING.fullName}
                className="relative w-7 h-7 sm:w-8 sm:h-8 object-contain z-10 p-0.5"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col justify-center">
              <div className="flex items-baseline gap-1 leading-none">
                <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Jet
                </span>
                <span className="text-xl sm:text-2xl font-extrabold text-indigo-700 tracking-tight">
                  Tutor
                </span>
              </div>
              <span className="text-xs font-bold tracking-wide text-slate-600 mt-1 leading-none">
                {BRANDING.subtitle}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden xl:flex items-center gap-1 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/60">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative px-3.5 py-2 rounded-xl text-[15px] font-bold tracking-wide transition-all duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                    isActive
                      ? 'text-indigo-700 bg-white shadow-sm border border-slate-200/60'
                      : 'text-slate-700 hover:text-slate-900 hover:bg-white/60'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          {/* Persistent Conversion Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onBookFreeLesson}
              className="hidden md:inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-[15px] font-bold tracking-wide text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/70 transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Book a Free Lesson</span>
            </button>

            <Link
              to="/register"
              className="hidden sm:inline-flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-2xl text-[15px] font-extrabold tracking-wide hover:bg-indigo-600 hover:shadow-xl hover:shadow-indigo-200 transition-all transform hover:-translate-y-0.5 group whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <span>Enroll Now</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            {/* Mobile & Tablet Menu Button */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={toggleMenu}
              className="xl:hidden p-3 text-slate-700 hover:text-indigo-600 hover:bg-white rounded-2xl transition-all border border-slate-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              aria-label="Toggle navigation menu"
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="xl:hidden absolute top-full left-0 w-full bg-white border-b border-slate-200 shadow-2xl max-h-[calc(100dvh-5.5rem)] overflow-y-auto"
          >
            <div className="flex flex-col p-5 gap-1.5">
              {NAV_ITEMS.map((item, idx) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                >
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={() => setIsMenuOpen(false)}
                    className={({ isActive }) =>
                      `group flex items-center justify-between py-3.5 px-4 rounded-xl text-lg font-extrabold transition-all border text-left ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200/70'
                          : 'text-slate-800 border-transparent hover:bg-slate-50 hover:text-indigo-700 hover:border-slate-100'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-5 h-5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                  </NavLink>
                </motion.div>
              ))}

              <div className="h-px bg-slate-100 my-2" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    onBookFreeLesson();
                  }}
                  className="flex items-center justify-center gap-2.5 py-4 px-4 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-200/70 font-black text-base tracking-wide transition-all hover:bg-indigo-100"
                >
                  <Calendar className="w-5 h-5 shrink-0" />
                  <span>Book a Free Lesson</span>
                </button>
                <Link
                  to="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-center gap-2.5 py-4 px-4 rounded-2xl bg-slate-900 text-white font-black text-base tracking-wide transition-all hover:bg-indigo-600 shadow-xl shadow-indigo-100"
                >
                  <UserPlus className="w-5 h-5 shrink-0" />
                  <span>Enroll Now</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;