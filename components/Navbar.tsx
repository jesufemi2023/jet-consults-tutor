import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BRANDING } from '../constants';
import { Menu, X, Calendar, ArrowRight } from 'lucide-react';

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
      setScrolled(window.scrollY > 16);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs'
          : 'bg-white/90 backdrop-blur-md border-b border-slate-200/70'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 xl:gap-6 h-[68px] lg:h-[76px]">
          {/* Zone 1: Brand Lockup */}
          <Link
            to="/"
            id="branding-logo"
            className="flex items-center gap-2.5 shrink-0 rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700"
          >
            <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center p-1 shrink-0">
              <img
                src={BRANDING.logoUrl}
                alt={BRANDING.fullName}
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-lg xl:text-xl font-extrabold text-slate-900 tracking-tight whitespace-nowrap">
                Jet <span className="text-indigo-700">Tutor</span>
              </span>
            </div>
          </Link>

          {/* Zone 2: Primary Navigation (Desktop & Landscape Tablet 1024px+) */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-3 xl:gap-6">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative py-2 text-[13px] xl:text-[15px] font-semibold tracking-normal whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-indigo-700'
                      : 'text-slate-700 hover:text-slate-950'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-indigo-700 transition-opacity duration-150 ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Conversion Actions & Mobile Toggle */}
          <div className="flex items-center gap-2 xl:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onBookFreeLesson}
              className="hidden md:inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 xl:px-4 py-2 rounded-xl text-[13px] xl:text-[14px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Book a Free Lesson</span>
            </button>

            <Link
              to="/register"
              className="hidden sm:inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 xl:px-5 py-2 rounded-xl text-[13px] xl:text-[14px] font-bold bg-slate-900 hover:bg-indigo-700 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>Enroll Now</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>

            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] p-2 rounded-xl text-slate-700 hover:text-slate-950 hover:bg-slate-100 border border-slate-200 transition-colors"
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Drawer (< 1024px) */}
      {isMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white shadow-lg max-h-[calc(100dvh-68px)] overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between min-h-[44px] px-4 py-3 rounded-xl text-base font-bold transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-800 hover:bg-slate-50 hover:text-slate-950'
                  }`
                }
              >
                <span>{item.label}</span>
                <ArrowRight className="w-4 h-4 opacity-60 shrink-0" />
              </NavLink>
            ))}

            <div className="h-px bg-slate-200 my-2" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  onBookFreeLesson();
                }}
                className="flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold text-base hover:bg-indigo-100 transition-colors"
              >
                <Calendar className="w-4 h-4 shrink-0" />
                <span>Book a Free Lesson</span>
              </button>
              <Link
                to="/register"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl bg-slate-900 text-white font-bold text-base hover:bg-indigo-700 transition-colors"
              >
                <span>Enroll Now</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;