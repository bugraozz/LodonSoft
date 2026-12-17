import React from 'react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { systemSettings, openLegalModal } = useApp();

  const companyName = systemSettings?.companyName || 'Lodonsoft Bilişim Teknolojileri A.Ş.';
  const email = systemSettings?.supportEmail || 'destek@lodonsoft.com';
  const phone = systemSettings?.phone || '+90 (212) 890 40 50';

  return (
    <footer className="relative bg-[#0d1025] text-[#c4cad4] overflow-hidden selection:bg-white/20 selection:text-white">
      {/* Hero-matched atmospheric radial glows concentrated at the bottom */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -left-[12%] bottom-[-420px] h-[760px] w-[860px] rounded-full opacity-70"
          style={{
            backgroundImage:
              'radial-gradient(closest-side at 50% 50%, rgba(255, 71, 133, 0.78), rgba(255, 71, 133, 0))',
          }}
        />
        <div
          className="absolute left-[30%] bottom-[-430px] h-[680px] w-[720px] rounded-full opacity-60"
          style={{
            backgroundImage:
              'radial-gradient(closest-side at 50% 50%, rgba(252, 81, 31, 0.72), rgba(252, 81, 31, 0))',
          }}
        />
        <div
          className="absolute -right-[10%] bottom-[-390px] h-[780px] w-[880px] rounded-full opacity-75"
          style={{
            backgroundImage:
              'radial-gradient(closest-side at 50% 50%, rgba(71, 145, 255, 0.8), rgba(71, 145, 255, 0))',
          }}
        />
        {/* Keep upper portion 100% #0d1025 so the transition from #booking is completely seamless */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, #0d1025 0%, #0d1025 38%, rgba(13, 16, 37, 0.65) 58%, rgba(13, 16, 37, 0) 86%)',
          }}
        />
      </div>

      {/* Large translucent LodonSoft background watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 bottom-[-0.14em] z-0 flex justify-center overflow-hidden leading-none"
      >
        <span
          className="font-extrabold tracking-[-0.04em] whitespace-nowrap bg-gradient-to-b from-white/[0.11] via-white/[0.05] to-transparent bg-clip-text text-transparent"
          style={{
            fontFamily: 'Nunito, "Plus Jakarta Sans", system-ui, sans-serif',
            fontSize: 'clamp(4.75rem, 18.5vw, 17.5rem)',
            lineHeight: 0.88,
          }}
        >
          LodonSoft
        </span>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 sm:pb-32 lg:pb-40">
        {/* Main Columns: Lodonsoft, İletişim */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 pb-12 border-b border-white/[0.10]">
          {/* Lodonsoft */}
          <div className="md:col-span-5 space-y-3">
            <h3 className="text-xl font-bold tracking-tight text-white font-sans">
              Lodonsoft
            </h3>
            <p className="text-sm text-[#c4cad4]/80 leading-relaxed max-w-md font-normal">
              Yüksek performanslı yazılım mimarileri, bulut altyapıları ve kurumsal ölçekte modern dijital ürünler geliştiren teknoloji stüdyosu.
            </p>
          </div>
          {/* İletişim */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-sm font-semibold tracking-wider text-white uppercase font-sans">
              İletişim
            </h4>
            <div className="text-sm text-[#c4cad4]/80 leading-relaxed space-y-1.5">
              <p>
                <a
                  href={`mailto:${email}`}
                  className="hover:text-white transition-colors inline-block"
                >
                  {email}
                </a>
              </p>
              <p>
                <a
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="hover:text-white transition-colors inline-block"
                >
                  {phone}
                </a>
              </p>
              <p className="text-xs text-[#98a2b8] pt-1">
                Hafta İçi: 09:00 - 18:30
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Telif Hakkı & Hukuki Bağlantılar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#a9b2c7] font-sans">
          <p>© 2026 {companyName}. Tüm hakları saklıdır.</p>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <button
              type="button"
              onClick={() => openLegalModal('privacy')}
              className="text-[#c4cad4]/85 hover:text-white transition-colors cursor-pointer"
            >
              Gizlilik Politikası
            </button>
            <span className="text-white/20">·</span>
            <button
              type="button"
              onClick={() => openLegalModal('terms')}
              className="text-[#c4cad4]/85 hover:text-white transition-colors cursor-pointer"
            >
              Kullanım Koşulları
            </button>
            <span className="text-white/20">·</span>
            <button
              type="button"
              onClick={() => openLegalModal('kvkk')}
              className="text-[#c4cad4]/85 hover:text-white transition-colors cursor-pointer"
            >
              KVKK Aydınlatma Metni
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
