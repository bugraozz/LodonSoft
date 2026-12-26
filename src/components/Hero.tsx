import React from 'react';
import { useApp } from '../context/AppContext';
import ComponentWorkshopHero from '../sections/component-workshop-hero/App.jsx';
import '../sections/component-workshop-hero/style.css';

export interface HeroSlideItem {
  id: string;
  label: string;
  desktopSrc: string;
  mobileSrc: string;
  browserUrl: string;
  alt: string;
}

export interface HeroScreenMediaConfig {
  type: 'slideshow' | 'video' | 'image';
  slides?: HeroSlideItem[];
  intervalMs?: number;
  src?: string;
  poster?: string;
  mobileSrc?: string;
  browserUrl?: string;
  alt?: string;
}

// Hero masaüstü ekranı ve iPhone 16 Pro için senkronize profesyonel 3D ana görsel.
export const HERO_SCREEN_MEDIA: HeroScreenMediaConfig = {
  type: 'image',
  src: '/mockups/hero-visual-desktop.jpg',
  mobileSrc: '/mockups/hero-visual-mobile.jpg',
  browserUrl: 'lodonsoft.com',
  alt: 'Lodonsoft yazılım mühendisliği ve dijital mimari vitrini',
};

export const Hero: React.FC = () => {
  const { setActiveView } = useApp();

  const scrollToSection = (id: string, fallbackView?: 'booking') => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else if (fallbackView) {
      setActiveView(fallbackView);
    }
  };

  return (
    <div className="component-workshop-hero-root -mt-[calc(4rem+env(safe-area-inset-top))]">
      <ComponentWorkshopHero
        media={HERO_SCREEN_MEDIA}
        onBookingClick={() => scrollToSection('booking', 'booking')}
        onQuoteClick={() => scrollToSection('booking', 'booking')}
        onServicesClick={() => scrollToSection('services')}
        onProjectsClick={() => scrollToSection('projects')}
      />
    </div>
  );
};

export default Hero;
