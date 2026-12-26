import React, { useEffect, useRef, useState } from 'react';
import { Calendar, ArrowRight } from 'lucide-react';
import { Iphone16Pro } from '@/components/ui/iphone-16-pro';
import SpecularButton from '@/components/ui/specular-button';

function Stars() {
  return (
    <span className="stars">
      {[0, 1, 2, 3].map((n) => (
        <i key={n} style={{ animationDelay: `${n * 0.4}s` }}>
          ✦
        </i>
      ))}
    </span>
  );
}

/**
 * @param {{
 *   media?: {
 *     type?: 'slideshow' | 'video' | 'image';
 *     slides?: Array<{
 *       id: string;
 *       label: string;
 *       desktopSrc: string;
 *       mobileSrc: string;
 *       browserUrl?: string;
 *       alt?: string;
 *     }>;
 *     intervalMs?: number;
 *     src?: string;
 *     mobileSrc?: string;
 *     poster?: string;
 *     alt?: string;
 *     browserUrl?: string;
 *   };
 *   activeSlide?: number;
 *   isPaused?: boolean;
 *   onSelectSlide?: (index: number) => void;
 *   onPrevSlide?: () => void;
 *   onNextSlide?: () => void;
 *   onPauseChange?: (paused: boolean) => void;
 * }} props
 */
function SyncedStageMedia({ media, activeSlide = 0 }) {
  const desktopVideoRef = useRef(null);
  const phoneVideoRef = useRef(null);

  const slides = Array.isArray(media?.slides) ? media.slides : [];
  const isSlideshow = media?.type === 'slideshow' && slides.length > 0;
  const isVideo = !isSlideshow && media?.type === 'video';
  const desktopSrc = media?.src || '/reel.mp4';
  const mobileSrc = media?.mobileSrc || desktopSrc;
  const poster = media?.poster || '/mockups/desktop-screen.jpg';
  const alt = media?.alt || 'Lodonsoft dijital ürün vitrini';

  useEffect(() => {
    if (!isVideo) return;
    const desktop = desktopVideoRef.current;
    const phone = phoneVideoRef.current;
    if (!desktop || !phone) return;

    const syncTime = () => {
      if (Number.isFinite(desktop.currentTime) && Math.abs(phone.currentTime - desktop.currentTime) > 0.08) {
        try {
          phone.currentTime = desktop.currentTime;
        } catch {}
      }
    };

    const syncPlay = () => {
      syncTime();
      phone.play().catch(() => {});
    };

    const syncPause = () => {
      phone.pause();
    };

    desktop.addEventListener('play', syncPlay);
    desktop.addEventListener('playing', syncPlay);
    desktop.addEventListener('pause', syncPause);
    desktop.addEventListener('seeked', syncTime);
    desktop.addEventListener('timeupdate', syncTime);
    phone.addEventListener('canplay', syncPlay);

    const driftTimer = setInterval(syncTime, 250);

    desktop.play().catch(() => {});
    phone.play().catch(() => {});

    return () => {
      clearInterval(driftTimer);
      desktop.removeEventListener('play', syncPlay);
      desktop.removeEventListener('playing', syncPlay);
      desktop.removeEventListener('pause', syncPause);
      desktop.removeEventListener('seeked', syncTime);
      desktop.removeEventListener('timeupdate', syncTime);
      phone.removeEventListener('canplay', syncPlay);
    };
  }, [isVideo, desktopSrc, mobileSrc]);

  return (
    <div className="workshop-stage">
      <div className="desktop-viewport">
        {isSlideshow ? (
          slides.map((slide, idx) => (
            <img
              key={slide.id}
              className={`stage-media slide-layer${idx === activeSlide ? ' is-active' : ''}`}
              src={slide.desktopSrc}
              alt={slide.alt || slide.label}
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding="async"
            />
          ))
        ) : isVideo ? (
          <video
            ref={desktopVideoRef}
            className="stage-media"
            src={desktopSrc}
            poster={poster}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
        ) : (
          <img className="stage-media sync-motion-media" src={desktopSrc} alt={alt} />
        )}
        <div className="desktop-vignette" />
      </div>

      <div className="phone-iphone" role="region" aria-label="iPhone 16 Pro mobil önizlemesi">
        <div className="phone-screen-layer">
          {isSlideshow ? (
            slides.map((slide, idx) => (
              <img
                key={slide.id}
                className={`stage-media phone-slide-img slide-layer${idx === activeSlide ? ' is-active' : ''}`}
                src={slide.mobileSrc || slide.desktopSrc}
                alt={`${slide.alt || slide.label} (Mobil)`}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            ))
          ) : isVideo ? (
            <video
              ref={phoneVideoRef}
              className="stage-media"
              src={mobileSrc}
              poster={poster}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
            />
          ) : (
            <img className="stage-media sync-motion-media" src={mobileSrc} alt={`${alt} (Mobil)`} />
          )}
        </div>
        <Iphone16Pro slim className="phone-svg" />
      </div>
    </div>
  );
}

/**
 * @param {{
 *   media?: {
 *     type?: 'slideshow' | 'video' | 'image';
 *     slides?: Array<{
 *       id: string;
 *       label: string;
 *       desktopSrc: string;
 *       mobileSrc: string;
 *       browserUrl?: string;
 *       alt?: string;
 *     }>;
 *     intervalMs?: number;
 *     src?: string;
 *     mobileSrc?: string;
 *     poster?: string;
 *     alt?: string;
 *     browserUrl?: string;
 *   };
 *   onBookingClick?: () => void;
 *   onQuoteClick?: () => void;
 *   onServicesClick?: () => void;
 *   onProjectsClick?: () => void;
 * }} [props]
 */
export default function App(props = {}) {
  const { media, onBookingClick, onQuoteClick } = props;
  const slides = Array.isArray(media?.slides) ? media.slides : [];
  const isSlideshow = media?.type === 'slideshow' && slides.length > 0;
  const intervalMs = media?.intervalMs || 5200;

  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (!isSlideshow || slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isSlideshow, slides.length, intervalMs]);

  const currentSlide = isSlideshow ? slides[activeSlide] || slides[0] : null;
  const browserUrl = currentSlide?.browserUrl || media?.browserUrl || 'lodonsoft.com';

  function handleAction(e, callback, fallbackId) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (callback) {
      callback();
      return;
    }
    const el = document.getElementById(fallbackId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <main id="hero">
      <div className="background">
        <div />
        <div />
        <div />
      </div>
      <div className="hero-content">
        <div className="hero-header">
        
          <h1>İşinizi Geleceğe Taşıyan Dijital Çözümler</h1>
          <p className="intro-copy">
            Lodonsoft; özel web ve mobil yazılımlardan kurumsal bulut mimarilerine, şeffaf süreç takibi ve güvenli
            altyapılarla uçtan uca dijital dönüşüm sağlar.
          </p>
          <div className="cta-row">
            <SpecularButton
              size="lg"
              radius={0}
              tint="#ffffff"
              tintOpacity={0.96}
              textColor="#050506"
              lineColor="#ffffff"
              baseColor="#d4d4d8"
              intensity={1}
              idleIntensity={0.45}
              shineSize={10}
              shineFade={34}
              thickness={1.2}
              glow={1}
              followMouse
              proximity={250}
              onClick={() => handleAction(null, onBookingClick, 'booking')}
              className="hero-square-btn px-7! py-3.5! text-[15px]! font-semibold! gap-2.5!"
            >
              <Calendar className="w-4 h-4 text-[#050506]" />
              <span>Toplantı Planla</span>
            </SpecularButton>

            <SpecularButton
              size="lg"
              radius={0}
              tint="#ffffff"
              tintOpacity={0.05}
              textColor="#f5f5f5"
              lineColor="#ffffff"
              baseColor="#687089"
              intensity={1}
              idleIntensity={0.4}
              shineSize={10}
              shineFade={34}
              thickness={1.2}
              glow={1}
              followMouse
              proximity={250}
              onClick={() => handleAction(null, onQuoteClick, 'booking')}
              className="hero-square-btn px-7! py-3.5! text-[15px]! font-semibold! gap-2.5!"
            >
              <span>Hızlı Fiyat Teklifi Al</span>
              <ArrowRight className="w-4 h-4 text-[#f5f5f5]" />
            </SpecularButton>
          </div>
        </div>

        <div className="browser-showcase">
          <div className="browser-window">
            <div className="browser-bar">
              <div>
                <i />
                <i />
                <i />
                <span>← → ⟳</span>
              </div>
              <span>{browserUrl}</span>
              <div />
            </div>
            <div className="workshop">
              <SyncedStageMedia media={media} activeSlide={activeSlide} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
