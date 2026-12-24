import React from 'react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { systemSettings, openLegalModal } = useApp();

  const companyName = systemSettings?.companyName || 'Lodonsoft Bilişim Teknolojileri A.Ş.';
  const email = systemSettings?.supportEmail || 'destek@lodonsoft.com';
  const phone = systemSettings?.phone || '+90 (212) 890 40 50';

  return (
    <footer className="relative bg-[#0d1025] text-[#c4cad4] overflow-hidden selection:bg-white/20 selection:text-white">
      {/* Clean #ef223a horizon glow concentrated strictly along the bottom edge */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-[-220px] h-[360px] w-[125%] max-w-[1600px] rounded-full opacity-85"
          style={{
            backgroundImage:
              'radial-gradient(closest-side at 50% 50%, rgba(239, 34, 58, 0.72), rgba(239, 34, 58, 0.22) 55%, rgba(239, 34, 58, 0) 100%)',
          }}
        />
        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-[-150px] h-[220px] w-[70%] max-w-[960px] rounded-full opacity-70"
          style={{
            backgroundImage:
              'radial-gradient(closest-side at 50% 50%, rgba(239, 34, 58, 0.65), rgba(239, 34, 58, 0) 100%)',
          }}
        />
        {/* Keep upper portion 100% #0d1025 for a seamless transition from #booking */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, #0d1025 0%, #0d1025 52%, rgba(13, 16, 37, 0.45) 76%, rgba(13, 16, 37, 0) 100%)',
          }}
        />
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
