import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Shield, Menu, X } from 'lucide-react';
import { getAdminHref } from '../config/admin';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme, t, activeView, setActiveView, isMobileDeckActive } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const hideForMobileDeck = isMobileDeckActive && activeView === 'home' && !mobileMenuOpen;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (view: 'home' | 'booking', anchorId?: string) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    if (view === 'home' && anchorId) {
      setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          setTimeout(() => {
            document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth' });
          }, 150);
        }
      }, 80);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,border-color,backdrop-filter,transform,opacity] duration-300 ${
        hideForMobileDeck
          ? '-translate-y-full opacity-0 pointer-events-none sm:translate-y-0 sm:opacity-100 sm:pointer-events-auto'
          : 'translate-y-0 opacity-100'
      } ${
        isScrolled
          ? 'bg-[#0d1025]/85 backdrop-blur-xl border-b border-white/[0.08] shadow-[0_8px_30px_-12px_rgba(0,0,0,0.9)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16">
          {/* Zone 1: Brand wordmark */}
          <button
            onClick={() => handleNavClick('home')}
            className="-ml-4 shrink-0 cursor-pointer transition-opacity hover:opacity-90 sm:-ml-6 lg:-ml-8"
          >
            <img
              src="/lodonsoft-wordmark.png"
              alt="Lodonsoft"
              className="h-auto w-32 sm:w-36"
            />
          </button>

          {/* Zone 2: 4–5 clean single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-10 lg:gap-14 text-xs sm:text-sm font-medium text-[#c4cad4]">
            <button
              onClick={() => handleNavClick('home', 'services')}
              className="hover:text-[#f7f8f8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.services}
            </button>
            <button
              onClick={() => handleNavClick('home', 'projects')}
              className="hover:text-[#f7f8f8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.projects}
            </button>
            <button
              onClick={() => handleNavClick('home', 'testimonials')}
              className="hover:text-[#f7f8f8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.testimonials}
            </button>
            <button
              onClick={() => handleNavClick('booking')}
              className={`hover:text-[#f7f8f8] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'booking' ? 'text-white font-semibold' : ''
              }`}
            >
              {t.nav.booking}
            </button>
          </nav>

          {/* Zone 3: Mobile menu */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 text-[#8a8f98] hover:text-white rounded-lg focus:outline-hidden"
              aria-label={mobileMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-white/[0.08] bg-[#0a0b0e] px-4 pt-3 pb-6 space-y-3">
          <button
            onClick={() => handleNavClick('home', 'services')}
            className="block w-full text-left py-2 text-[#8a8f98] hover:text-white font-medium text-sm"
          >
            {t.nav.services}
          </button>
          <button
            onClick={() => handleNavClick('home', 'projects')}
            className="block w-full text-left py-2 text-[#8a8f98] hover:text-white font-medium text-sm"
          >
            {t.nav.projects}
          </button>
          <button
            onClick={() => handleNavClick('home', 'testimonials')}
            className="block w-full text-left py-2 text-[#8a8f98] hover:text-white font-medium text-sm"
          >
            {t.nav.testimonials}
          </button>
          <button
            onClick={() => handleNavClick('booking')}
            className="block w-full text-left py-2 text-[#8a8f98] hover:text-white font-medium text-sm"
          >
            {t.nav.booking}
          </button>
          <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between">
            <a
              href={getAdminHref()}
              className="flex items-center gap-1.5 text-xs text-zinc-300 font-medium py-1"
            >
              <Shield className="w-4 h-4" />
              <span>{t.nav.adminPortal}</span>
            </a>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleTheme}
                className="flex items-center gap-1.5 text-xs text-[#8a8f98] hover:text-white"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)] animate-pulse"></span>
                <span className="font-mono text-[11px]">Koyu tema</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
