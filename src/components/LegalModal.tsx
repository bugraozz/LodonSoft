import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldCheck,
  FileText,
  Lock,
  X,
  Printer,
  Copy,
  Check,
  Building,
  Calendar,
} from 'lucide-react';

export const LegalModal: React.FC = () => {
  const { legalModal, closeLegalModal, openLegalModal, systemSettings } = useApp();
  const [copied, setCopied] = useState(false);

  if (!legalModal?.isOpen) return null;

  const activeTab = legalModal.activeTab;

  const getContent = () => {
    switch (activeTab) {
      case 'privacy':
        return systemSettings.privacyPolicyContent || 'Gizlilik politikası metni henüz yapılandırılmamış.';
      case 'terms':
        return systemSettings.termsOfServiceContent || 'Kullanım koşulları metni henüz yapılandırılmamış.';
      case 'kvkk':
        return systemSettings.kvkkTextContent || 'KVKK aydınlatma metni henüz yapılandırılmamış.';
      default:
        return '';
    }
  };

  const getTitle = () => {
    switch (activeTab) {
      case 'privacy':
        return 'Gizlilik & Veri Güvenliği Politikası';
      case 'terms':
        return 'Kullanım Koşulları & Hizmet Şartları';
      case 'kvkk':
        return 'KVKK Aydınlatma & Veri Sahibi Hakları';
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const content = getContent();
  const companyName = systemSettings.legalEntityName || 'Lodonsoft Bilişim Teknolojileri A.Ş.';

  return (
    <div
      className="legal-modal-root fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-2 backdrop-blur-md animate-in fade-in duration-200 sm:p-5"
      onClick={closeLegalModal}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="legal-modal-content relative flex max-h-[calc(100dvh-1rem)] w-full max-w-5xl flex-col overflow-hidden border border-white/[0.12] bg-[#08090d] shadow-[0_40px_140px_-35px_rgba(0,0,0,0.95)] sm:max-h-[min(90dvh,900px)] print:max-h-none print:border-none print:bg-white print:text-black print:shadow-none"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent print:hidden"
        />

        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-white/[0.08] bg-white/[0.015] px-4 py-4 sm:px-7 sm:py-5 print:border-neutral-300 print:bg-white">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center border border-white/[0.12] bg-white/[0.04] text-white print:border-neutral-300 print:text-black">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#8a8f98]">
                  Hukuki Bilgilendirme
                </div>
                <div className="truncate text-[11px] font-medium text-zinc-300 print:text-black">
                  {companyName}
                </div>
              </div>
            </div>
            <h2
              id="legal-modal-title"
              className="text-lg font-semibold tracking-tight text-white sm:text-2xl print:text-black"
            >
              {getTitle()}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-[#8a8f98] sm:text-[11px]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                Yürürlük / Son Güncelleme: {systemSettings.legalLastUpdated || 'Ekim 2026'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" />
                Mersis: {systemSettings.mersisNumber || '0609088192300001'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={closeLegalModal}
            aria-label="Hukuki pencereyi kapat"
            title="Kapat"
            className="no-print grid h-9 w-9 shrink-0 place-items-center border border-white/[0.1] text-[#8a8f98] transition hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div
          role="group"
          aria-label="Hukuki belge türü"
          className="no-print flex shrink-0 gap-1 overflow-x-auto border-b border-white/[0.08] bg-[#0a0b0e] px-3 sm:px-5"
        >
          <button
            type="button"
            onClick={() => openLegalModal('privacy')}
            aria-pressed={activeTab === 'privacy'}
            className={`relative flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-3 text-[11px] font-semibold transition-colors sm:px-4 sm:text-xs ${
              activeTab === 'privacy'
                ? 'border-white text-white'
                : 'border-transparent text-[#8a8f98] hover:text-white'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Gizlilik Politikası</span>
          </button>

          <button
            type="button"
            onClick={() => openLegalModal('terms')}
            aria-pressed={activeTab === 'terms'}
            className={`relative flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-3 text-[11px] font-semibold transition-colors sm:px-4 sm:text-xs ${
              activeTab === 'terms'
                ? 'border-white text-white'
                : 'border-transparent text-[#8a8f98] hover:text-white'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Kullanım Koşulları</span>
          </button>

          <button
            type="button"
            onClick={() => openLegalModal('kvkk')}
            aria-pressed={activeTab === 'kvkk'}
            className={`relative flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-3 text-[11px] font-semibold transition-colors sm:px-4 sm:text-xs ${
              activeTab === 'kvkk'
                ? 'border-white text-white'
                : 'border-transparent text-[#8a8f98] hover:text-white'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>KVKK Aydınlatma Metni</span>
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-7 sm:py-6 print:overflow-visible print:px-0 print:py-0">
          <div className="grid gap-px border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-2 print:border-neutral-300 print:bg-neutral-200">
            <div className="min-w-0 bg-[#0a0b0e] p-3.5 print:bg-white">
              <div className="mb-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#62666d]">
                Ticari Unvan
              </div>
              <div className="break-words text-[11px] font-medium text-zinc-200 print:text-black">
                {companyName}
              </div>
            </div>
            <div className="min-w-0 bg-[#0a0b0e] p-3.5 print:bg-white">
              <div className="mb-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#62666d]">
                Vergi Dairesi / No
              </div>
              <div className="break-words text-[11px] font-medium text-zinc-200 print:text-black">
                {systemSettings.taxOffice || 'Zincirlikuyu VD'} · {systemSettings.taxNumber || '6090881923'}
              </div>
            </div>
            <div className="min-w-0 bg-[#0a0b0e] p-3.5 print:bg-white">
              <div className="mb-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#62666d]">
                Merkez Adresi
              </div>
              <div className="break-words text-[11px] font-medium text-zinc-200 print:text-black">
                {systemSettings.address || 'Büyükdere Cad. No: 198 Levent / İstanbul'}
              </div>
            </div>
            <div className="min-w-0 bg-[#0a0b0e] p-3.5 print:bg-white">
              <div className="mb-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#62666d]">
                İletişim E-postası
              </div>
              <div className="break-words text-[11px] font-medium text-zinc-200 print:text-black">
                {systemSettings.supportEmail || 'destek@lodonsoft.com'}
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a8f98] print:text-neutral-600">
            <Building className="h-3.5 w-3.5" />
            <span>Resmî Belge Metni</span>
          </div>
          <div className="mt-2 border border-white/[0.08] bg-[#07080a] px-4 py-4 text-[13px] leading-7 text-zinc-200 selection:bg-white/20 sm:px-6 sm:py-5 sm:text-sm print:border-neutral-300 print:bg-white print:text-black">
            <div className="whitespace-pre-line break-words font-sans">{content}</div>
          </div>
        </div>

        <footer className="no-print flex shrink-0 flex-col gap-3 border-t border-white/[0.08] bg-[#0a0b0e] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <p className="text-[10px] leading-relaxed text-[#62666d]">
            Bu metinler Lodonsoft Yönetim Paneli üzerinden güncellenmektedir.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="btn-linear-secondary inline-flex h-9 items-center gap-2 rounded-none px-3 text-[11px] font-medium text-zinc-300 transition-colors hover:text-white"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Kopyalandı' : 'Metni Kopyala'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="btn-linear-secondary inline-flex h-9 items-center gap-2 rounded-none px-3 text-[11px] font-medium text-zinc-300 transition-colors hover:text-white"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Yazdır / PDF</span>
            </button>

            <button
              type="button"
              onClick={closeLegalModal}
              className="btn-linear-primary inline-flex h-9 items-center justify-center rounded-none px-4 text-[11px] font-semibold"
            >
              Kapat
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
};
