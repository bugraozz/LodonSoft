import React from 'react';
import { useApp } from '../context/AppContext';
import ComponentWorkshopHero from '../sections/component-workshop-hero/App.jsx';
import '../sections/component-workshop-hero/style.css';

// Kendi video veya görselinizi public/ klasörüne koyup buradan değiştirebilirsiniz.
// type: 'video' için src: '/reel.mp4' (veya '/mockups/demo.mp4')
// type: 'image' için src: '/mockups/desktop-screen.jpg'
// İsteğe bağlı olarak mobileSrc verirseniz telefon içinde o medya, boş bırakırsanız aynı medya ikisinde senkron oynar.
export const HERO_SCREEN_MEDIA: {
  type: 'video' | 'image';
  src: string;
  poster?: string;
  mobileSrc?: string;
  browserUrl?: string;
  alt?: string;
} = {
  type: 'video',
  src: '/reel.mp4',
  poster: '/mockups/desktop-screen.jpg',
  mobileSrc: '',
  browserUrl: 'lodonsoft.com',
  alt: 'Lodonsoft yazılım ve dijital ürün vitrini',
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
