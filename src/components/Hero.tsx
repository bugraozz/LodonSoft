import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Safari } from '@/components/ui/safari';
import { Iphone16Pro } from '@/components/ui/iphone-16-pro';
import MaskedHeading from '@/components/ui/masked-heading';
import SpecularButton from '@/components/ui/specular-button';
import { Scales } from './ui/scales';

// Kendi ekran görsellerinizi public/mockups/ klasörüne koyup
// dosya adını değiştirebilir veya doğrudan bu iki dosyayı güncelleyebilirsiniz.
const HERO_MOCKUP_MEDIA = {
  browserUrl: 'lodonsoft.com',
  desktopScreenSrc: '/mockups/desktop-screen.jpg',
  mobileScreenSrc: '/mockups/mobile-screen.jpg',
};

export const Hero: React.FC = () => {
  const { t, setActiveView } = useApp();
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [isCompactScreen, setIsCompactScreen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerHeight <= 800 : false
  );
  useEffect(() => {
    const desktopMq = window.matchMedia('(min-width: 1024px)');
    const compactScreenMq = window.matchMedia('(max-height: 800px)');
    const update = () => {
      setIsDesktop(desktopMq.matches);
      setIsCompactScreen(compactScreenMq.matches);
    };
    update();
    desktopMq.addEventListener('change', update);
    compactScreenMq.addEventListener('change', update);
    return () => {
      desktopMq.removeEventListener('change', update);
      compactScreenMq.removeEventListener('change', update);
    };
  }, []);

  return (
    <section
      className={`relative -mt-16 w-full min-h-screen min-h-[100dvh] flex flex-col justify-between items-center overflow-hidden bg-[#050506] ${
        isCompactScreen ? 'pt-12 pb-2 sm:pt-12 sm:pb-2' : 'pt-20 pb-6 sm:pt-24 sm:pb-8'
      }`}
    >
      <Scales
        orientation="vertical"
        size={150}
        color="rgba(255, 255, 200, 0.095)"
        className="opacity-80 [mask-image:radial-gradient(ellipse_90%_75%_at_50%_48%,black_20%,transparent_100%)]"
      />

      {/* Top spacer to guarantee perfect optical vertical centering */}
      <div className="w-full h-1 hidden sm:block" />

      <div className="relative z-20 w-full px-4 sm:px-6 lg:px-6 xl:px-8 2xl:px-12 my-auto">
        <div className={`mx-auto grid w-full max-w-[110rem] grid-cols-1 items-center gap-x-4 lg:grid-cols-12 lg:gap-x-14 ${isCompactScreen ? 'gap-y-4 lg:gap-y-4' : 'gap-y-6 lg:gap-y-8'}`}>
          <div className="w-full text-center lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:text-left">
            {/* Main Headline with MaskedHeading */}
            <MaskedHeading
              tag="h1"
              text={t.hero.title}
              mediaType="video"
              src="/reel.mp4"
              poster="/linear.webp"
              fillScale={1.10}
              parallax={16}
              reveal="scale"
              trigger="mount"
              spotlight={false}
              spotlightRadius={150}
              outline={false}
              duration={0.65}
              stagger={0}
              drift={18}
              hoverZoom={0}
              align={isDesktop ? 'left' : 'center'}
              brightness={1}
              saturation={1}
              grayscale={true}
              outlineWidth={1}
              weight={1000}
              tracking={-0.03}
              lineHeight={1.04}
              textScale={isDesktop ? (isCompactScreen ? 0.12 : 0.14) : 0.085}
              tint="a45b00"
              className="text-white"
            />

          </div>

          <div className="order-2 relative flex w-full items-center justify-center lg:col-span-7 lg:col-start-6 lg:row-span-3 lg:row-start-1">
            <div className="relative ml-auto flex w-full max-w-[54rem] items-center justify-end pb-8 lg:py-2 lg:pb-8">
              <motion.div
                initial={{ opacity: 0, x: 12, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none relative z-10 mr-auto w-[88%] sm:w-[86%] max-w-[44rem] rounded-xl overflow-hidden shadow-[0_30px_70px_rgba(0,0,0,0.9)] ring-1 ring-white/15 [transform:perspective(1400px)_rotateY(-11deg)_rotateX(2deg)]"
              >
                <Safari
                  url={HERO_MOCKUP_MEDIA.browserUrl}
                  src={HERO_MOCKUP_MEDIA.desktopScreenSrc}
                  className="w-full h-auto block"
                />
              </motion.div>

              {/* iPhone 16 Pro mockup on the right side of Safari */}
              <motion.div
                initial={{ opacity: 0, x: 18, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className={`pointer-events-none absolute right-1 sm:right-2 lg:right-[7%] -bottom-4 sm:-bottom-2 z-20 w-[25%] min-w-[90px] ${isCompactScreen ? 'max-w-[110px]' : 'max-w-[150px]'} [transform:perspective(1200px)_rotateY(-13deg)_rotateX(2deg)] drop-shadow-[0_26px_52px_rgba(0,0,0,0.95)]`}
              >
                <Iphone16Pro
                  src={HERO_MOCKUP_MEDIA.mobileScreenSrc}
                  className="h-auto w-full text-zinc-950"
                />
              </motion.div>
            </div>
          </div>

          <div className="order-3 w-full max-w-sm text-center lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:text-left">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="text-sm sm:text-base text-[#8a8f98] leading-relaxed font-normal text-balance"
            >
              {t.hero.subtitle}
            </motion.p>

          </div>

          <div className="order-4 w-full lg:col-span-5 lg:col-start-1 lg:row-start-3">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className={`flex flex-wrap items-center justify-center gap-3.5 lg:justify-start ${isCompactScreen ? 'pt-3' : 'pt-4'}`}
            >
              <SpecularButton
                size="lg"
                radius={0}
                tint="#ffffff"
                tintOpacity={0.04}
                textColor="#f5f5f5"
                lineColor="#ffffff"
                baseColor="#525252"
                intensity={1}
                idleIntensity={0.35}
                shineSize={10}
                shineFade={34}
                thickness={1.2}
                glow={1}
                followMouse
                proximity={250}
                onClick={() => {
                  const el = document.getElementById('booking');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                  else setActiveView('booking');
                }}
                className="px-7! py-3.5! text-xs! sm:text-sm! gap-2.5!"
              >
                <Calendar className="w-4 h-4 text-[#f5f5f5]" />
                <span>{t.hero.ctaBooking}</span>
              </SpecularButton>

              <SpecularButton
                size="lg"
                radius={0}
                tint="#ffffff"
                tintOpacity={0.04}
                textColor="#f5f5f5"
                lineColor="#ffffff"
                baseColor="#525252"
                intensity={1}
                idleIntensity={0.35}
                shineSize={10}
                shineFade={34}
                thickness={1.2}
                glow={1}
                followMouse
                proximity={250}
                onClick={() => {
                  const el = document.getElementById('booking');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                  else setActiveView('booking');
                }}
                className="px-7! py-3.5! text-xs! sm:text-sm! gap-2.5!"
              >
                <span>{t.hero.ctaQuote}</span>
                <ArrowRight className="w-4 h-4 text-[#f5f5f5]" />
              </SpecularButton>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Down Indicator */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        onClick={() => {
          document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
        }}
        className="relative z-20 pt-4 text-[#8a8f98] hover:text-white transition-colors flex flex-col items-center gap-1 cursor-pointer text-[11px] font-mono tracking-wider opacity-60 hover:opacity-100"
        aria-label="Aşağı kaydır"
      >
        <ChevronDown className="w-4 h-4 animate-bounce" />
      </motion.button>
    </section>
  );
};
