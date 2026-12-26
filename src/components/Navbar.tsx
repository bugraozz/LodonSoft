import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Menu, X } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { t, activeView, setActiveView } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isPastHeroTop, setIsPastHeroTop] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8);
      setIsPastHeroTop(window.scrollY > 260);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const isHeroTop = activeView === 'home' && !isPastHeroTop;
    const targetColor = isHeroTop ? '#c81e37' : '#0d1025';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', targetColor);
    }
    document.documentElement.style.backgroundColor = targetColor;
  }, [activeView, isPastHeroTop]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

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
      ref={headerRef}
      className={`relative md:sticky md:top-0 z-40 pt-[env(safe-area-inset-top)] transition-[background-color,border-color,backdrop-filter] duration-300 ${
        mobileMenuOpen
          ? 'bg-[#0d1025]/90 backdrop-blur-xl border-b border-white/[0.08] shadow-[0_8px_30px_-12px_rgba(0,0,0,0.9)]'
          : isScrolled
            ? 'bg-transparent border-b border-transparent md:bg-[#0d1025]/85 md:backdrop-blur-xl md:border-b md:border-white/[0.08] md:shadow-[0_8px_30px_-12px_rgba(0,0,0,0.9)]'
            : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16">
          {/* Zone 1: Brand wordmark */}
          <button
            onClick={() => handleNavClick('home')}
            className="ml-0 shrink-0 cursor-pointer transition-opacity hover:opacity-90 sm:-ml-6 lg:-ml-8"
          >
            <img
              src="/lodonsoft-wordmark.png"
              alt="Lodonsoft"
              width={1929}
              height={561}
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
        <div className="md:hidden absolute inset-x-0 top-full border-b border-white/[0.12] bg-[#0d1025]/92 backdrop-blur-xl px-4 pt-3 pb-5 space-y-2 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.75)]">
          <button
            onClick={() => handleNavClick('home', 'services')}
            className="block w-full text-left py-2.5 text-[#c4cad4] hover:text-white font-medium text-sm transition-colors"
          >
            {t.nav.services}
          </button>
          <button
            onClick={() => handleNavClick('home', 'projects')}
            className="block w-full text-left py-2.5 text-[#c4cad4] hover:text-white font-medium text-sm transition-colors"
          >
            {t.nav.projects}
          </button>
          <button
            onClick={() => handleNavClick('home', 'testimonials')}
            className="block w-full text-left py-2.5 text-[#c4cad4] hover:text-white font-medium text-sm transition-colors"
          >
            {t.nav.testimonials}
          </button>
          <button
            onClick={() => handleNavClick('booking')}
            className="block w-full text-left py-2.5 text-[#c4cad4] hover:text-white font-medium text-sm transition-colors"
          >
            {t.nav.booking}
          </button>
        </div>
      )}
    </header>
  );
};
