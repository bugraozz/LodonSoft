import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { INITIAL_SERVICES } from '../data/initialData';
import { Calendar, FileText, CheckCircle2, Copy, Video, Users, ChevronDown, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'motion/react';
import { LogoBurst } from '@/components/ui/logo-burst';

interface SelectOption {
  value: string;
  label: string;
}

interface BookingSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel: string;
}

const BookingSelect: React.FC<BookingSelectProps> = ({ value, onChange, options, ariaLabel }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];

  return (
    <div ref={containerRef} className={`relative w-full min-w-0 max-w-full ${open ? 'z-40' : 'z-10'}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full min-w-0 max-w-full flex items-center justify-between gap-2.5 bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] rounded-xl px-3.5 py-2.5 text-left text-xs sm:text-sm text-[#f7f8f8] focus:outline-hidden focus:border-white/[0.32] transition-colors cursor-pointer"
      >
        <span className="min-w-0 flex-1 whitespace-normal break-words leading-snug">
          {selectedOption?.label}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-[#8a8f98] transition-transform duration-200 ${
            open ? 'rotate-180 text-white' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className="absolute left-0 right-0 top-full z-30 mt-1.5 w-full max-w-full max-h-64 overflow-y-auto bg-[#0d1025] border border-white/[0.18] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.85)] py-1"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full px-3.5 py-2.5 text-left text-xs sm:text-sm leading-snug whitespace-normal break-words flex items-start justify-between gap-2.5 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-white/[0.12] text-white font-medium'
                    : 'text-[#c4cad4] hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <span className="min-w-0 flex-1">{opt.label}</span>
                {isSelected && <Check className="w-4 h-4 shrink-0 mt-0.5 text-white" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const BookingQuoteSection: React.FC = () => {
  const { t, addAppointment, addQuote, services, systemSettings, openLegalModal } = useApp();
  const [activeTab, setActiveTab] = useState<'appointment' | 'quote'>('appointment');

  // Appointment Form State
  const [aptService, setAptService] = useState('srv-web');
  const [aptDate, setAptDate] = useState('2026-10-15');
  const [aptTime, setAptTime] = useState('14:00');
  const [aptChannel, setAptChannel] = useState<'google_meet' | 'zoom' | 'office'>('google_meet');
  const [aptName, setAptName] = useState('');
  const [aptCompany, setAptCompany] = useState('');
  const [aptEmail, setAptEmail] = useState('');
  const [aptPhone, setAptPhone] = useState('');
  const [aptNotes, setAptNotes] = useState('');
  const [aptNdaAccepted, setAptNdaAccepted] = useState(false);
  const [quoteNdaAccepted, setQuoteNdaAccepted] = useState(false);

  // Quote Form State
  const [quoteServices, setQuoteServices] = useState<string[]>(['srv-web']);
  const [quoteBudget, setQuoteBudget] = useState('₺75.000 - ₺150.000');
  const [quoteTimeline, setQuoteTimeline] = useState('2 - 3 Ay');
  const [quoteFeatures, setQuoteFeatures] = useState<string[]>([
    'Çoklu Dil Desteği',
    'Güvenli Ödeme Entegrasyonu',
    'Admin Yönetim Paneli',
  ]);
  const [quoteDescription, setQuoteDescription] = useState('');
  const [quoteName, setQuoteName] = useState('');
  const [quoteCompany, setQuoteCompany] = useState('');
  const [quoteEmail, setQuoteEmail] = useState('');
  const [quotePhone, setQuotePhone] = useState('');

  // Success Modal
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const timeSlots = ['10:00', '11:30', '14:00', '15:30', '17:00'];
  const budgetOptions: SelectOption[] = [
    { value: '₺40.000 - ₺75.000', label: '₺40.000 - ₺75.000' },
    { value: '₺75.000 - ₺150.000', label: '₺75.000 - ₺150.000 (Önerilen MVP)' },
    { value: '₺150.000 - ₺300.000', label: '₺150.000 - ₺300.000 (Genişletilmiş)' },
    { value: '₺300.000+', label: '₺300.000+ (Kurumsal Ölçek)' },
  ];
  const timelineOptions: SelectOption[] = [
    { value: '3 - 4 Hafta (Acil MVP)', label: '3 - 4 Hafta (Hızlı MVP)' },
    { value: '2 - 3 Ay', label: '2 - 3 Ay (Standart Kapsam)' },
    { value: '3 - 6 Ay', label: '3 - 6 Ay (Kapsamlı Sistem)' },
    { value: 'Esnek / Fazlı', label: 'Esnek / Aşamalı Dağıtım' },
  ];
  const serviceOptions: SelectOption[] = services.map((s) => ({
    value: s.id,
    label: `${s.number}. ${s.title.tr}`,
  }));
  const featureOptions = [
    'Çoklu Dil Desteği',
    'Güvenli Ödeme & 3D Secure',
    'Otomatik e-Fatura Entegrasyonu',
    'Admin Yönetim Paneli',
    'Kullanıcı Rol & Yetkilendirme',
    'Yapay Zeka / LLM Entegrasyonu',
    'Canlı Müşteri Sohbeti',
    'SEO & Core Web Vitals',
  ];

  const handleToggleService = (id: string) => {
    setQuoteServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleToggleFeature = (feat: string) => {
    setQuoteFeatures((prev) =>
      prev.includes(feat) ? prev.filter((f) => f !== feat) : [...prev, feat]
    );
  };

  const handleAppointmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aptName || !aptEmail || !aptPhone) return;
    setIsSubmitting(true);
    setSubmissionError(null);

    try {
      const matchedService = services.find((s) => s.id === aptService);
      const code = await addAppointment({
        clientName: aptName,
        companyName: aptCompany || 'Bireysel / Girişimci',
        email: aptEmail,
        phone: aptPhone,
        serviceId: aptService,
        serviceName: matchedService ? matchedService.title.tr : 'Özel Yazılım',
        date: aptDate,
        timeSlot: aptTime,
        meetingType: aptChannel,
        notes: aptNotes,
      });

      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      setGeneratedCode(code);
      setIsSuccessModalOpen(true);
    } catch (error) {
      setSubmissionError(error instanceof Error ? error.message : 'Randevu talebi gönderilemedi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteName || !quoteEmail || !quotePhone) return;
    setIsSubmitting(true);
    setSubmissionError(null);

    try {
      const code = await addQuote({
        clientName: quoteName,
        companyName: quoteCompany || 'Girişim',
        email: quoteEmail,
        phone: quotePhone,
        selectedServices: quoteServices,
        budgetRange: quoteBudget,
        targetTimeline: quoteTimeline,
        features: quoteFeatures,
        description: quoteDescription,
      });

      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      setGeneratedCode(code);
      setIsSuccessModalOpen(true);
    } catch (error) {
      setSubmissionError(error instanceof Error ? error.message : 'Teklif talebi gönderilemedi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCode = () => {
    if (generatedCode) {
      navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section id="booking" className="relative isolate overflow-hidden py-24 bg-[#0d1025]">
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0 opacity-30">
        <LogoBurst
          tentacleCount={180}
          color="#f5f1f0"
          radius={0.95}
          duration={1.6}
          replayOnClick={false}
        />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mb-14"
        >
          <div className="text-xs uppercase tracking-widest text-[#8a8f98] font-semibold mb-2">
            İŞ BİRLİĞİ & BAŞLANGIÇ
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#f7f8f8] tracking-tight text-balance">
            {t.booking.sectionTitle}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#8a8f98] leading-relaxed">
            {t.booking.sectionSubtitle}
          </p>
        </motion.div>

        {/* Tab Selection */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-1.5 p-1 bg-white/[0.05] backdrop-blur-xl border border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] rounded-none max-w-md mb-8"
        >
          <button
            onClick={() => setActiveTab('appointment')}
            className={`flex-1 py-2 px-4 text-xs sm:text-sm font-medium rounded-none transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'appointment'
                ? 'bg-white text-black shadow-xs'
                : 'text-[#b4bcc8] hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{t.booking.tabAppointment}</span>
          </button>
          <button
            onClick={() => setActiveTab('quote')}
            className={`flex-1 py-2 px-4 text-xs sm:text-sm font-medium rounded-none transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'quote'
                ? 'bg-white text-black shadow-xs'
                : 'text-[#b4bcc8] hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{t.booking.tabQuote}</span>
          </button>
        </motion.div>

        {/* Form Container with Glassmorphism Frame */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.55, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="border border-white/[0.16] bg-white/[0.05] backdrop-blur-2xl rounded-none p-4 sm:p-10 shadow-[0_30px_80px_-28px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.16)] max-w-7xl"
        >
          {activeTab === 'appointment' ? (
            /* ================= APPOINTMENT SCHEDULER ================= */
            <form onSubmit={handleAppointmentSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {/* Service Selection */}
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-2">
                    {t.booking.serviceSelectLabel}
                  </label>
                  <BookingSelect
                    value={aptService}
                    onChange={setAptService}
                    options={serviceOptions}
                    ariaLabel={t.booking.serviceSelectLabel}
                  />
                </div>

                {/* Meeting Channel */}
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-2">
                    {t.booking.meetingTypeLabel}
                  </label>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setAptChannel('google_meet')}
                      className={`min-w-0 p-2.5 rounded-xl border text-center transition-colors cursor-pointer flex flex-col items-center gap-1 ${
                        aptChannel === 'google_meet'
                          ? 'bg-white text-black border-white'
                          : 'bg-white/[0.04] border-white/[0.12] text-[#b4bcc8] hover:bg-white/[0.08] hover:border-white/[0.22] hover:text-white'
                      }`}
                    >
                      <Video className="w-4 h-4 shrink-0" />
                      <span className="w-full truncate">Google Meet</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAptChannel('zoom')}
                      className={`min-w-0 p-2.5 rounded-xl border text-center transition-colors cursor-pointer flex flex-col items-center gap-1 ${
                        aptChannel === 'zoom'
                          ? 'bg-white text-black border-white'
                          : 'bg-white/[0.04] border-white/[0.12] text-[#b4bcc8] hover:bg-white/[0.08] hover:border-white/[0.22] hover:text-white'
                      }`}
                    >
                      <Video className="w-4 h-4 shrink-0" />
                      <span className="w-full truncate">Zoom</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAptChannel('office')}
                      className={`min-w-0 p-2.5 rounded-xl border text-center transition-colors cursor-pointer flex flex-col items-center gap-1 ${
                        aptChannel === 'office'
                          ? 'bg-white text-black border-white'
                          : 'bg-white/[0.04] border-white/[0.12] text-[#b4bcc8] hover:bg-white/[0.08] hover:border-white/[0.22] hover:text-white'
                      }`}
                    >
                      <Users className="w-4 h-4 shrink-0" />
                      <span className="w-full truncate">Ofis (Levent)</span>
                    </button>
                  </div>
                </div>

                {/* Date Picker */}
                <div className="min-w-0">
                  <label htmlFor="apt-date" className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-2">
                    {t.booking.dateLabel}
                  </label>
                  <input
                    id="apt-date"
                    type="date"
                    value={aptDate}
                    onChange={(e) => setAptDate(e.target.value)}
                    className="w-full min-w-0 max-w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] rounded-xl px-3.5 py-2.5 text-sm text-[#f7f8f8] focus:outline-hidden focus:border-white/[0.32] transition-colors cursor-pointer font-mono"
                  />
                </div>

                {/* Time Slot Picker */}
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-2">
                    {t.booking.timeLabel}
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {timeSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setAptTime(slot)}
                        className={`py-2 text-xs font-mono font-medium rounded-lg border transition-colors cursor-pointer ${
                          aptTime === slot
                            ? 'bg-white text-black border-white'
                            : 'bg-white/[0.04] border-white/[0.12] text-[#b4bcc8] hover:bg-white/[0.08] hover:border-white/[0.22] hover:text-white'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Contact Details */}
              <div className="pt-4 border-t border-white/[0.12] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="apt-name" className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-1.5">
                    {t.booking.nameLabel} *
                  </label>
                  <input
                    id="apt-name"
                    type="text"
                    required
                    value={aptName}
                    onChange={(e) => setAptName(e.target.value)}
                    placeholder="Adınız Soyadınız"
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] rounded-xl px-3.5 py-2.5 text-sm text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden focus:border-white/[0.32] transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="apt-company" className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-1.5">
                    {t.booking.companyLabel}
                  </label>
                  <input
                    id="apt-company"
                    type="text"
                    value={aptCompany}
                    onChange={(e) => setAptCompany(e.target.value)}
                    placeholder="Şirket / Kuruluş"
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] rounded-xl px-3.5 py-2.5 text-sm text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden focus:border-white/[0.32] transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="apt-email" className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-1.5">
                    {t.booking.emailLabel} *
                  </label>
                  <input
                    id="apt-email"
                    type="email"
                    required
                    value={aptEmail}
                    onChange={(e) => setAptEmail(e.target.value)}
                    placeholder="ornek@sirket.com"
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] rounded-xl px-3.5 py-2.5 text-sm text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden focus:border-white/[0.32] transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="apt-phone" className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-1.5">
                    {t.booking.phoneLabel} *
                  </label>
                  <input
                    id="apt-phone"
                    type="tel"
                    required
                    value={aptPhone}
                    onChange={(e) => setAptPhone(e.target.value)}
                    placeholder="+90 5XX XXX XX XX"
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] rounded-xl px-3.5 py-2.5 text-sm text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden focus:border-white/[0.32] transition-colors"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label htmlFor="apt-notes" className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-1.5">
                  {t.booking.notesLabel}
                </label>
                <textarea
                  id="apt-notes"
                  rows={2}
                  value={aptNotes}
                  onChange={(e) => setAptNotes(e.target.value)}
                  placeholder={t.booking.notesPlaceholder}
                  className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] rounded-xl p-3 text-sm text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden focus:border-white/[0.32] transition-colors"
                ></textarea>
              </div>

              {systemSettings.requireNdaBeforeDiscovery && (
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.04] border border-white/[0.12] cursor-pointer text-xs text-zinc-300">
                  <input
                    type="checkbox"
                    required
                    checked={aptNdaAccepted}
                    onChange={(e) => setAptNdaAccepted(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded accent-emerald-500 cursor-pointer shrink-0"
                  />
                  <div>
                    <span className="font-semibold text-white block">
                      Keşif Toplantısı Öncesi Zorunlu Gizlilik Sözleşmesi (NDA) *
                    </span>
                    <span className="text-[#8a8f98] text-[11px] leading-relaxed">
                      Toplantıda paylaşılacak proje fikirleri, veri yapıları ve ticari sırların korunmasını taahhüt eden{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          openLegalModal('terms');
                        }}
                        className="text-emerald-400 underline hover:text-emerald-300 cursor-pointer font-medium"
                      >
                        Hizmet Koşulları & Gizlilik Protokolü
                      </button>
                      'nü okudum ve kabul ediyorum.
                    </span>
                  </div>
                </label>
              )}

              {submissionError && (
                <p role="alert" className="text-sm text-red-300">
                  {submissionError}
                </p>
              )}
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-linear-primary px-6 py-3 text-sm font-semibold rounded-lg cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Gönderiliyor…' : t.booking.submitAppointment}
                </button>
              </div>
            </form>
          ) : (
            /* ================= CUSTOM QUOTE REQUEST ================= */
            <form onSubmit={handleQuoteSubmit} className="space-y-6">
              {/* Service Multiple Checklist */}
              <div>
                <label className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-2">
                  İhtiyaç Duyulan Hizmetler (Çoklu Seçim)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {services.map((s) => (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => handleToggleService(s.id)}
                      className={`p-3 rounded-xl border text-left text-xs font-medium transition-colors cursor-pointer flex items-center justify-between ${
                        quoteServices.includes(s.id)
                          ? 'bg-white/[0.14] border-white/70 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                          : 'bg-white/[0.04] border-white/[0.12] text-[#b4bcc8] hover:bg-white/[0.08] hover:border-white/[0.22] hover:text-white'
                      }`}
                    >
                      <span className="truncate">{s.title.tr}</span>
                      {quoteServices.includes(s.id) && (
                        <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Budget & Timeline */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-2">
                    {t.booking.budgetLabel}
                  </label>
                  <BookingSelect
                    value={quoteBudget}
                    onChange={setQuoteBudget}
                    options={budgetOptions}
                    ariaLabel={t.booking.budgetLabel}
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-2">
                    {t.booking.timelineLabel}
                  </label>
                  <BookingSelect
                    value={quoteTimeline}
                    onChange={setQuoteTimeline}
                    options={timelineOptions}
                    ariaLabel={t.booking.timelineLabel}
                  />
                </div>
              </div>

              {/* Desired Capabilities Checklist */}
              <div>
                <label className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-2">
                  {t.booking.featuresLabel}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {featureOptions.map((feat) => (
                    <button
                      type="button"
                      key={feat}
                      onClick={() => handleToggleFeature(feat)}
                      className={`p-2.5 rounded-xl border text-xs text-left transition-colors cursor-pointer truncate ${
                        quoteFeatures.includes(feat)
                          ? 'bg-white/[0.14] border-white/70 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                          : 'bg-white/[0.04] border-white/[0.12] text-[#b4bcc8] hover:bg-white/[0.08] hover:border-white/[0.22] hover:text-white'
                      }`}
                    >
                      {feat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label htmlFor="quote-description" className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-1.5">
                  {t.booking.descriptionLabel} *
                </label>
                <textarea
                  id="quote-description"
                  rows={3}
                  required
                  value={quoteDescription}
                  onChange={(e) => setQuoteDescription(e.target.value)}
                  placeholder={t.booking.descriptionPlaceholder}
                  className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] rounded-xl p-3 text-sm text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden focus:border-white/[0.32] transition-colors"
                ></textarea>
              </div>

              {/* Contact Info */}
              <div className="pt-4 border-t border-white/[0.12] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="quote-name" className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-1.5">
                    {t.booking.nameLabel} *
                  </label>
                  <input
                    id="quote-name"
                    type="text"
                    required
                    value={quoteName}
                    onChange={(e) => setQuoteName(e.target.value)}
                    placeholder="Adınız Soyadınız"
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] rounded-xl px-3.5 py-2.5 text-sm text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden focus:border-white/[0.32] transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="quote-company" className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-1.5">
                    {t.booking.companyLabel}
                  </label>
                  <input
                    id="quote-company"
                    type="text"
                    value={quoteCompany}
                    onChange={(e) => setQuoteCompany(e.target.value)}
                    placeholder="Şirket / Kuruluş"
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] rounded-xl px-3.5 py-2.5 text-sm text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden focus:border-white/[0.32] transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="quote-email" className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-1.5">
                    {t.booking.emailLabel} *
                  </label>
                  <input
                    id="quote-email"
                    type="email"
                    required
                    value={quoteEmail}
                    onChange={(e) => setQuoteEmail(e.target.value)}
                    placeholder="ornek@sirket.com"
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] rounded-xl px-3.5 py-2.5 text-sm text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden focus:border-white/[0.32] transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="quote-phone" className="block text-xs font-semibold text-[#8a8f98] uppercase tracking-wider mb-1.5">
                    {t.booking.phoneLabel} *
                  </label>
                  <input
                    id="quote-phone"
                    type="tel"
                    required
                    value={quotePhone}
                    onChange={(e) => setQuotePhone(e.target.value)}
                    placeholder="+90 5XX XXX XX XX"
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] rounded-xl px-3.5 py-2.5 text-sm text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden focus:border-white/[0.32] transition-colors"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.04] border border-white/[0.12] cursor-pointer text-xs text-zinc-300">
                <input
                  type="checkbox"
                  required
                  checked={quoteNdaAccepted}
                  onChange={(e) => setQuoteNdaAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-emerald-500 cursor-pointer shrink-0"
                />
                <div>
                  <span className="font-semibold text-white block">
                    Teklif ve Gizlilik Sözleşmesi Onayı *
                  </span>
                  <span className="text-[#8a8f98] text-[11px] leading-relaxed">
                    Tarafıma sunulacak bütçe ve mimari teklif sürecinde{' '}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        openLegalModal('privacy');
                      }}
                      className="text-emerald-400 underline hover:text-emerald-300 cursor-pointer font-medium"
                    >
                      Gizlilik Politikası
                    </button>
                    {' '}ve{' '}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        openLegalModal('kvkk');
                      }}
                      className="text-emerald-400 underline hover:text-emerald-300 cursor-pointer font-medium"
                    >
                      KVKK Aydınlatma Metni
                    </button>
                    'ni okudum, kabul ediyorum.
                  </span>
                </div>
              </label>

              {submissionError && (
                <p role="alert" className="text-sm text-red-300">
                  {submissionError}
                </p>
              )}
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-linear-primary px-6 py-3 text-sm font-semibold rounded-lg cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Gönderiliyor…' : t.booking.submitQuote}
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>

      {/* Confirmation Modal */}
      {isSuccessModalOpen && generatedCode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-[#0d1025]/70 backdrop-blur-2xl border border-white/[0.16] rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.14)] text-center">
            <div className="w-12 h-12 rounded-full bg-white/[0.06] text-white flex items-center justify-center mx-auto mb-4 border border-white/[0.12]">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            </div>

            <h3 className="text-xl font-bold text-[#f7f8f8] mb-2">
              {t.booking.successTitle}
            </h3>

            <p className="text-xs sm:text-sm text-[#8a8f98] mb-6 leading-relaxed">
              {activeTab === 'appointment'
                ? t.booking.successMessageAppointment
                : t.booking.successMessageQuote}
            </p>

            {/* Reference Tracking Code Box */}
            <div className="bg-white/[0.05] border border-white/[0.12] rounded-xl p-4 mb-6">
              <div className="text-xs text-[#8a8f98] mb-1 font-mono">
                {activeTab === 'appointment' ? t.booking.appointmentCodeLabel : t.booking.quoteCodeLabel}
              </div>
              <div className="flex items-center justify-center gap-3">
                <span className="font-mono text-xl font-bold text-white tracking-wider">
                  {generatedCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="p-1.5 text-[#8a8f98] hover:text-white rounded-md bg-white/[0.04] hover:bg-white/[0.08] transition-colors cursor-pointer"
                  title="Kopyala"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              {copied && <div className="text-xs text-emerald-400 mt-1">{t.common.copied}</div>}
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setIsSuccessModalOpen(false)}
                className="w-full py-2 px-4 text-xs font-medium text-[#8a8f98] hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                {t.booking.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
