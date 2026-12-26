import React, { useState } from 'react';
import {
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  Landmark,
  LayoutGrid,
  Mail,
  MessageSquareText,
  Save,
  Send,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { SystemSettings } from '../types';

interface AdminSettingsPanelProps {
  settings: SystemSettings;
  onChange: (settings: SystemSettings) => void;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  isSaving: boolean;
  saveError: string | null;
}

type SectionKey = 'general' | 'channels' | 'notifications' | 'templates' | 'summary';

const SECTIONS: {
  key: SectionKey;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'general', label: 'Genel Bilgiler', description: 'Şirket & iletişim', icon: Building2 },
  { key: 'channels', label: 'Kanallar', description: 'SMS & e-posta', icon: SlidersHorizontal },
  { key: 'notifications', label: 'Bildirimler', description: 'Olaylar & zamanlama', icon: Bell },
  { key: 'templates', label: 'Şablonlar', description: 'Mesaj içerikleri', icon: MessageSquareText },
  { key: 'summary', label: 'Özet', description: 'Durum kontrolü', icon: LayoutGrid },
];

const inputClass =
  'w-full rounded-none border border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] px-3.5 py-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] transition-colors focus:border-white/[0.32] focus:outline-hidden';

const Field: React.FC<{ label: string; hint?: string; children: React.ReactNode }> = ({
  label,
  hint,
  children,
}) => (
  <div className="space-y-1.5">
    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f98]">{label}</label>
    {children}
    {hint && <p className="text-[10px] leading-relaxed text-[#8a8f98]">{hint}</p>}
  </div>
);

const Toggle: React.FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}> = ({ checked, onChange, label, disabled = false }) => (
  <label
    className={`inline-flex items-center gap-2 ${
      disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'
    }`}
  >
    <span className="relative inline-flex">
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="h-5 w-9 rounded-full bg-white/10 transition-colors peer-checked:bg-emerald-500/80 peer-focus-visible:ring-2 peer-focus-visible:ring-[#ef223a]/60" />
      <span className="pointer-events-none absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-4" />
    </span>
    <span className="text-[11px] font-medium text-[#c4cad4]">{label}</span>
  </label>
);

const Panel: React.FC<{
  title: string;
  description?: string;
  icon: React.ComponentType<{ className?: string }>;
  action?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, description, icon: Icon, action, children }) => (
  <section className="rounded-none border border-white/[0.14] bg-white/[0.045] backdrop-blur-2xl shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.14)] p-5 sm:p-6">
    <div className="mb-5 flex flex-col gap-4 border-b border-white/[0.10] pb-5 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-none border border-white/[0.14] bg-white/[0.06] text-white">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold tracking-tight text-[#f7f8f8]">{title}</h3>
          {description && <p className="mt-1 text-[11px] leading-relaxed text-[#8a8f98]">{description}</p>}
        </div>
      </div>
      {action}
    </div>
    {children}
  </section>
);

const StatusRow: React.FC<{ label: string; value: string; ok: boolean }> = ({ label, value, ok }) => (
  <div className="flex items-center justify-between gap-3 py-2">
    <span className="text-[11px] text-[#8a8f98]">{label}</span>
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
        ok ? 'text-emerald-300' : 'text-amber-300'
      }`}
    >
      {ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
      {value}
    </span>
  </div>
);

const NOTIFICATION_EVENTS: {
  label: string;
  smsKey: keyof SystemSettings;
  emailKey: keyof SystemSettings;
}[] = [
  {
    label: 'Yeni randevu talebi',
    smsKey: 'smsNotifyNewAppointment',
    emailKey: 'emailNotifyNewAppointment',
  },
  {
    label: 'Teklif oluşturuldu / onaylandı',
    smsKey: 'smsNotifyNewQuote',
    emailKey: 'emailNotifyNewQuote',
  },
  {
    label: 'Ödeme alındı',
    smsKey: 'smsNotifyPaymentReceived',
    emailKey: 'emailNotifyPaymentReceived',
  },
  {
    label: 'Ödeme vade hatırlatması',
    smsKey: 'smsNotifyPaymentReminder',
    emailKey: 'emailNotifyPaymentReminder',
  },
  {
    label: 'Proje durumu güncellendi',
    smsKey: 'smsNotifyProjectUpdate',
    emailKey: 'emailNotifyProjectUpdate',
  },
  {
    label: 'Randevu hatırlatması',
    smsKey: 'smsNotifyAppointmentReminder',
    emailKey: 'emailNotifyAppointmentReminder',
  },
  {
    label: 'Yeni müşteriye hoş geldin e-postası',
    smsKey: 'autoSendWelcomeEmail',
    emailKey: 'autoSendWelcomeEmail',
  },
];

const EMAIL_TEMPLATES: {
  title: string;
  subjectKey: keyof SystemSettings;
  bodyKey: keyof SystemSettings;
  description: string;
}[] = [
  {
    title: 'Hoş geldin e-postası',
    subjectKey: 'emailWelcomeSubject',
    bodyKey: 'emailWelcomeTemplate',
    description: 'Yeni müşteri kaydı sonrası gönderilir.',
  },
  {
    title: 'Randevu talebi',
    subjectKey: 'emailAppointmentSubject',
    bodyKey: 'emailAppointmentTemplate',
    description: 'Randevu oluşturulduğunda gönderilir.',
  },
  {
    title: 'Teklif bildirimi',
    subjectKey: 'emailQuoteSubject',
    bodyKey: 'emailQuoteTemplate',
    description: 'Teklif hazırlandığında veya onaylandığında gönderilir.',
  },
  {
    title: 'Ödeme alındı',
    subjectKey: 'emailPaymentSubject',
    bodyKey: 'emailPaymentTemplate',
    description: 'Fatura ödendi olarak işaretlendiğinde gönderilir.',
  },
  {
    title: 'Ödeme vade hatırlatması',
    subjectKey: 'emailPaymentReminderSubject',
    bodyKey: 'emailPaymentReminderTemplate',
    description: 'Fatura vadesi yaklaşırken gönderilir.',
  },
  {
    title: 'Proje durumu güncellemesi',
    subjectKey: 'emailProjectUpdateSubject',
    bodyKey: 'emailProjectUpdateTemplate',
    description: 'Proje aşaması değiştiğinde gönderilir.',
  },
  {
    title: 'Randevu hatırlatması',
    subjectKey: 'emailAppointmentReminderSubject',
    bodyKey: 'emailAppointmentReminderTemplate',
    description: 'Randevu saatinden önce gönderilir.',
  },
];

export const AdminSettingsPanel: React.FC<AdminSettingsPanelProps> = ({
  settings,
  onChange,
  onSubmit,
  isSaving,
  saveError,
}) => {
  const [activeSection, setActiveSection] = useState<SectionKey>('general');
  const [testSmsPhone, setTestSmsPhone] = useState('');
  const [testSmsStatus, setTestSmsStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [isTestingSms, setIsTestingSms] = useState(false);

  const [testEmailAddress, setTestEmailAddress] = useState('');
  const [testEmailStatus, setTestEmailStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [isTestingEmail, setIsTestingEmail] = useState(false);

  const handleTestSms = async () => {
    setIsTestingSms(true);
    setTestSmsStatus(null);
    try {
      const response = await fetch('/api/settings/test-sms', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: testSmsPhone || settings.phone, settings }),
      });
      const data = await response.json().catch(() => ({}));
      setTestSmsStatus({
        ok: response.ok && Boolean(data.ok),
        text: data.detail || data.error || (response.ok ? 'Test SMS gönderildi.' : 'Test SMS başarısız.'),
      });
    } catch (error) {
      setTestSmsStatus({
        ok: false,
        text: error instanceof Error ? error.message : 'Test SMS isteği başarısız oldu.',
      });
    } finally {
      setIsTestingSms(false);
    }
  };

  const handleTestEmail = async () => {
    setIsTestingEmail(true);
    setTestEmailStatus(null);
    try {
      const response = await fetch('/api/settings/test-email', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: testEmailAddress || settings.supportEmail, settings }),
      });
      const data = await response.json().catch(() => ({}));
      setTestEmailStatus({
        ok: response.ok && Boolean(data.ok),
        text: data.detail || data.error || (response.ok ? 'Test e-postası gönderildi.' : 'Test e-postası başarısız.'),
      });
    } catch (error) {
      setTestEmailStatus({
        ok: false,
        text: error instanceof Error ? error.message : 'Test e-posta isteği başarısız oldu.',
      });
    } finally {
      setIsTestingEmail(false);
    }
  };

  const update = <K extends keyof SystemSettings>(key: K, value: SystemSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  const activeMeta = SECTIONS.find((section) => section.key === activeSection) || SECTIONS[0];

  const enabledClientEvents = NOTIFICATION_EVENTS.filter((event) => {
    if (event.smsKey === 'autoSendWelcomeEmail') {
      return settings.emailEnabled && settings.autoSendWelcomeEmail;
    }
    return (
      (settings.smsEnabled && Boolean(settings[event.smsKey])) ||
      (settings.emailEnabled && Boolean(settings[event.emailKey]))
    );
  }).length;

  const saveButton = (
    <button
      type="submit"
      disabled={isSaving}
      className="btn-linear-primary inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-none px-5 py-2.5 text-xs font-semibold shadow-lg disabled:cursor-wait disabled:opacity-60"
    >
      <Save className="h-4 w-4 text-black" />
      <span>{isSaving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}</span>
    </button>
  );

  return (
    <form onSubmit={onSubmit} className="mx-auto w-full max-w-7xl space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-none border border-white/[0.14] bg-white/[0.05] px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-[0.18em] text-[#c4cad4]">
            <SlidersHorizontal className="h-3 w-3 text-[#ef223a]" />
            Sistem Ayarları
          </div>
          <h2 className="mt-3 text-xl font-bold tracking-tight text-[#f7f8f8] sm:text-2xl">
            Yönetim & İletişim Ayarları
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#8a8f98]">
            Şirket bilgilerini, gönderim kanallarını, bildirim kurallarını ve mesaj şablonlarını
            bölümler halinde düzenleyin.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {saveError && (
            <p role="alert" className="max-w-xs text-right text-xs text-red-300">
              {saveError}
            </p>
          )}
          {saveButton}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
        {/* Section navigation */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <nav className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {SECTIONS.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.key;
              return (
                <button
                  key={section.key}
                  type="button"
                  onClick={() => setActiveSection(section.key)}
                  className={`flex min-w-[160px] items-center gap-3 rounded-none border px-3.5 py-2.5 text-left backdrop-blur-xl transition-colors cursor-pointer lg:min-w-0 ${
                    isActive
                      ? 'border-white/[0.28] bg-white/[0.10] text-white shadow-[inset_2px_0_0_#ef223a]'
                      : 'border-white/[0.12] bg-white/[0.04] text-[#c4cad4] hover:border-white/[0.22] hover:bg-white/[0.07] hover:text-white'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#ef223a]' : 'text-[#8a8f98]'}`} />
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold">{section.label}</span>
                    <span className="block truncate text-[10px] text-[#8a8f98]">
                      {section.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="hidden rounded-none border border-white/[0.14] bg-white/[0.045] backdrop-blur-2xl p-4 lg:block">
            <div className="mb-2 text-[10px] font-mono font-semibold uppercase tracking-[0.16em] text-[#8a8f98]">
              Kanal Durumu
            </div>
            <StatusRow
              label="SMS"
              value={settings.smsEnabled ? 'Aktif' : 'Kapalı'}
              ok={settings.smsEnabled}
            />
            <StatusRow
              label="E-posta"
              value={settings.emailEnabled ? 'Aktif' : 'Kapalı'}
              ok={settings.emailEnabled}
            />
            <StatusRow
              label="SMTP"
              value={settings.smtpHost && settings.smtpUser ? 'Hazır' : 'Eksik'}
              ok={Boolean(settings.smtpHost && settings.smtpUser)}
            />
            <div className="mt-2 border-t border-white/[0.10] pt-3 text-[10px] leading-relaxed text-[#8a8f98]">
              {enabledClientEvents} / {NOTIFICATION_EVENTS.length} müşteri bildirimi aktif.
            </div>
          </div>
        </aside>

        {/* Section content */}
        <div className="min-w-0 space-y-5">
          {activeSection === 'general' && (
            <>
              <Panel
                title="Şirket & İletişim"
                description="Sitede ve fatura belgelerinde kullanılan kurumsal bilgiler."
                icon={Building2}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Şirket Ünvanı">
                    <input
                      type="text"
                      value={settings.companyName}
                      onChange={(e) => update('companyName', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Ticari Ünvan">
                    <input
                      type="text"
                      value={settings.legalEntityName}
                      onChange={(e) => update('legalEntityName', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Destek E-posta">
                    <input
                      type="email"
                      value={settings.supportEmail}
                      onChange={(e) => update('supportEmail', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Fatura E-posta">
                    <input
                      type="email"
                      value={settings.billingEmail}
                      onChange={(e) => update('billingEmail', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Telefon">
                    <input
                      type="text"
                      value={settings.phone}
                      onChange={(e) => update('phone', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="WhatsApp">
                    <input
                      type="text"
                      value={settings.whatsappNumber}
                      onChange={(e) => update('whatsappNumber', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Vergi Dairesi">
                    <input
                      type="text"
                      value={settings.taxOffice}
                      onChange={(e) => update('taxOffice', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Vergi / TC Kimlik No">
                    <input
                      type="text"
                      value={settings.taxNumber}
                      onChange={(e) => update('taxNumber', e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                  </Field>
                  <Field label="Kuruluş Yılı">
                    <input
                      type="text"
                      value={settings.establishedYear}
                      onChange={(e) => update('establishedYear', e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                  </Field>
                  <Field label="Merkez Adres" hint="Site alt bilgisi ve fatura belgelerinde kullanılır.">
                    <input
                      type="text"
                      value={settings.address}
                      onChange={(e) => update('address', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                </div>
              </Panel>

              <div className="flex items-start gap-2.5 rounded-none border border-white/[0.14] bg-white/[0.04] backdrop-blur-xl p-4">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#ef223a]" />
                <p className="text-[11px] leading-relaxed text-[#c4cad4]">
                  Bu bilgiler Web sitesi alt bilgisi, fatura başlığı ve müşteri iletişim
                  kanallarında kullanılır. Değişiklikler kaydedildikten sonra yayına alınır.
                </p>
              </div>
            </>
          )}

          {activeSection === 'channels' && (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <Panel
                title="SMS Sağlayıcısı"
                description="SMS bildirimlerini açın ve sağlayıcı hesabınızı tanımlayın."
                icon={Smartphone}
                action={
                  <Toggle
                    checked={settings.smsEnabled}
                    onChange={(checked) => update('smsEnabled', checked)}
                    label={settings.smsEnabled ? 'Aktif' : 'Kapalı'}
                  />
                }
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                  <Field label="Sağlayıcı">
                    <select
                      value={settings.smsProvider}
                      onChange={(e) =>
                        update('smsProvider', e.target.value as SystemSettings['smsProvider'])
                      }
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="netgsm" className="bg-[#0d1025] text-white">Netgsm</option>
                      <option value="iletimerkezi" className="bg-[#0d1025] text-white">İleti Merkezi</option>
                      <option value="twilio" className="bg-[#0d1025] text-white">Twilio</option>
                      <option value="mutlucell" className="bg-[#0d1025] text-white">Mutlucell</option>
                      <option value="verimor" className="bg-[#0d1025] text-white">Verimor</option>
                    </select>
                  </Field>
                  <Field label="Gönderici adı (başlık)">
                    <input
                      type="text"
                      required={settings.smsEnabled}
                      value={settings.smsSenderId}
                      onChange={(e) => update('smsSenderId', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="API kullanıcı adı">
                    <input
                      type="text"
                      required={settings.smsEnabled}
                      value={settings.smsApiUser}
                      onChange={(e) => update('smsApiUser', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="API anahtarı">
                    <input
                      type="password"
                      required={settings.smsEnabled}
                      value={settings.smsApiKey}
                      onChange={(e) => update('smsApiKey', e.target.value)}
                      autoComplete="new-password"
                      className={inputClass}
                    />
                  </Field>
                </div>

                <div className="mt-5 border-t border-white/[0.10] pt-4 space-y-2.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a8f98]">
                    SMS Bağlantı Testi
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="tel"
                      value={testSmsPhone}
                      onChange={(e) => setTestSmsPhone(e.target.value)}
                      placeholder={settings.phone || '+90 5XX XXX XX XX'}
                      className={`${inputClass} flex-1 font-mono`}
                    />
                    <button
                      type="button"
                      onClick={() => void handleTestSms()}
                      disabled={isTestingSms}
                      className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border border-white/[0.18] bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.12] disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{isTestingSms ? 'Gönderiliyor...' : 'Test SMS Gönder'}</span>
                    </button>
                  </div>
                  {testSmsStatus && (
                    <p className={`text-[11px] ${testSmsStatus.ok ? 'text-emerald-300' : 'text-red-300'}`}>
                      {testSmsStatus.text}
                    </p>
                  )}
                </div>
              </Panel>

              <Panel
                title="E-posta (SMTP)"
                description="SMTP bağlantısını yapılandırın ve müşteri e-postalarını etkinleştirin."
                icon={Server}
                action={
                  <Toggle
                    checked={settings.emailEnabled}
                    onChange={(checked) => update('emailEnabled', checked)}
                    label={settings.emailEnabled ? 'Aktif' : 'Kapalı'}
                  />
                }
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                  <Field label="SMTP sunucu">
                    <input
                      type="text"
                      required={settings.emailEnabled}
                      value={settings.smtpHost}
                      onChange={(e) => update('smtpHost', e.target.value)}
                      placeholder="smtp.ornek.com"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="SMTP portu">
                    <input
                      type="number"
                      min="1"
                      max="65535"
                      value={settings.smtpPort}
                      onChange={(e) => update('smtpPort', Number(e.target.value))}
                      className={`${inputClass} font-mono`}
                    />
                  </Field>
                  <Field label="SMTP kullanıcı / gönderici e-posta">
                    <input
                      type="email"
                      required={settings.emailEnabled}
                      value={settings.smtpUser}
                      onChange={(e) => update('smtpUser', e.target.value)}
                      placeholder="bildirim@ornek.com"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="SMTP parola / uygulama şifresi" hint="Sunucuda SMTP_PASSWORD ortam değişkeni ile de verilebilir.">
                    <input
                      type="password"
                      value={settings.smtpPassword ?? ''}
                      onChange={(e) => update('smtpPassword', e.target.value)}
                      autoComplete="new-password"
                      placeholder="••••••••••••"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Gönderici görünen adı">
                    <input
                      type="text"
                      required={settings.emailEnabled}
                      value={settings.smtpSenderName}
                      onChange={(e) => update('smtpSenderName', e.target.value)}
                      placeholder="Şirket adı"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Bağlantı güvenliği (SSL / TLS)" hint="Port 465 için açık, 587 STARTTLS için kapalı bırakın.">
                    <div className="pt-1.5">
                      <Toggle
                        checked={Boolean(settings.smtpSecure ?? settings.smtpPort === 465)}
                        onChange={(checked) => update('smtpSecure', checked)}
                        label={settings.smtpSecure ?? settings.smtpPort === 465 ? 'SSL/TLS (465)' : 'STARTTLS (587)'}
                      />
                    </div>
                  </Field>
                </div>

                <div className="mt-5 border-t border-white/[0.10] pt-4 space-y-2.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a8f98]">
                    SMTP Bağlantı Testi
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="email"
                      value={testEmailAddress}
                      onChange={(e) => setTestEmailAddress(e.target.value)}
                      placeholder={settings.supportEmail || 'test@lodonsoft.com'}
                      className={`${inputClass} flex-1`}
                    />
                    <button
                      type="button"
                      onClick={() => void handleTestEmail()}
                      disabled={isTestingEmail}
                      className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border border-white/[0.18] bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.12] disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{isTestingEmail ? 'Gönderiliyor...' : 'Test E-postası Gönder'}</span>
                    </button>
                  </div>
                  {testEmailStatus && (
                    <p className={`text-[11px] ${testEmailStatus.ok ? 'text-emerald-300' : 'text-red-300'}`}>
                      {testEmailStatus.text}
                    </p>
                  )}
                </div>
              </Panel>
            </div>
          )}

          {activeSection === 'notifications' && (
            <>
              <Panel
                title="Müşteri Bildirimleri"
                description="Hangi olaylarda SMS veya e-posta gönderileceğini seçin."
                icon={Bell}
              >
                <div className="divide-y divide-white/[0.06]">
                  {NOTIFICATION_EVENTS.map((event) => {
                    const isWelcomeEmail = event.smsKey === 'autoSendWelcomeEmail';
                    return (
                      <div
                        key={event.label}
                        className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <span className="text-xs text-zinc-200">{event.label}</span>
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                          {!isWelcomeEmail && (
                            <Toggle
                              checked={Boolean(settings[event.smsKey])}
                              onChange={(checked) => update(event.smsKey, checked as never)}
                              label="SMS"
                              disabled={!settings.smsEnabled}
                            />
                          )}
                          <Toggle
                            checked={Boolean(settings[event.emailKey])}
                            onChange={(checked) => update(event.emailKey, checked as never)}
                            label="E-posta"
                            disabled={!settings.emailEnabled}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Panel>

              <Panel
                title="Yönetici Bildirimleri"
                description="Yeni talep ve ödemelerde yönetim ekibinin haberdar edilmesi."
                icon={ShieldCheck}
              >
                <div className="flex flex-wrap gap-x-8 gap-y-4">
                  <Toggle
                    checked={settings.notifyOnNewAppointment}
                    onChange={(checked) => update('notifyOnNewAppointment', checked)}
                    label="Yeni randevu"
                  />
                  <Toggle
                    checked={settings.notifyOnNewQuote}
                    onChange={(checked) => update('notifyOnNewQuote', checked)}
                    label="Yeni teklif"
                  />
                  <Toggle
                    checked={settings.notifyOnPaymentReceived}
                    onChange={(checked) => update('notifyOnPaymentReceived', checked)}
                    label="Ödeme alındı"
                  />
                  <Toggle
                    checked={settings.whatsappAutoResponder}
                    onChange={(checked) => update('whatsappAutoResponder', checked)}
                    label="WhatsApp otomatik cevap"
                  />
                </div>
              </Panel>

              <Panel
                title="Hatırlatma & Zamanlama"
                description="Bildirimlerin ne kadar önce gönderileceğini belirleyin."
                icon={Clock}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Field label="SMS randevu hatırlatma (saat)">
                    <input
                      type="number"
                      min="0"
                      value={settings.smsAppointmentReminderHours}
                      onChange={(e) =>
                        update('smsAppointmentReminderHours', Number(e.target.value))
                      }
                      className={`${inputClass} font-mono`}
                    />
                  </Field>
                  <Field label="E-posta randevu hatırlatma (saat)">
                    <input
                      type="number"
                      min="0"
                      value={settings.appointmentReminderHours}
                      onChange={(e) => update('appointmentReminderHours', Number(e.target.value))}
                      className={`${inputClass} font-mono`}
                    />
                  </Field>
                  <Field label="Teklif takip (gün)">
                    <input
                      type="number"
                      min="0"
                      value={settings.quoteFollowUpDays}
                      onChange={(e) => update('quoteFollowUpDays', Number(e.target.value))}
                      className={`${inputClass} font-mono`}
                    />
                  </Field>
                  <Field label="Ödeme vade uyarısı (gün)">
                    <input
                      type="number"
                      min="0"
                      value={settings.invoiceOverdueWarningDays}
                      onChange={(e) => update('invoiceOverdueWarningDays', Number(e.target.value))}
                      className={`${inputClass} font-mono`}
                    />
                  </Field>
                </div>
              </Panel>
            </>
          )}

          {activeSection === 'templates' && (
            <>
              <div className="flex items-start gap-2.5 rounded-none border border-white/[0.14] bg-white/[0.04] backdrop-blur-xl p-4">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#ef223a]" />
                <p className="text-[11px] leading-relaxed text-[#8a8f98]">
                  Şablon değişkenleri:{' '}
                  <span className="font-mono text-[#f7f8f8]">
                    {'{musteri_adi}'} {'{proje_adi}'} {'{tarih}'} {'{saat}'} {'{tutar}'}
                  </span>{' '}
                  — kaydedildiğinde müşteri mesajlarında otomatik olarak doldurulur.
                </p>
              </div>

              <Panel
                title="SMS & WhatsApp Şablonları"
                description="Kısa mesaj ve WhatsApp otomatik cevap metinleri."
                icon={MessageSquareText}
              >
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                  <Field label="Ödeme vade hatırlatma SMS">
                    <textarea
                      rows={3}
                      value={settings.smsPaymentTemplate}
                      onChange={(e) => update('smsPaymentTemplate', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Proje durumu güncelleme SMS">
                    <textarea
                      rows={3}
                      value={settings.smsProjectUpdateTemplate}
                      onChange={(e) => update('smsProjectUpdateTemplate', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Teklif SMS">
                    <textarea
                      rows={3}
                      value={settings.smsQuoteTemplate}
                      onChange={(e) => update('smsQuoteTemplate', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Randevu SMS">
                    <textarea
                      rows={3}
                      value={settings.smsAppointmentTemplate}
                      onChange={(e) => update('smsAppointmentTemplate', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="WhatsApp otomatik cevap metni">
                    <textarea
                      rows={3}
                      value={settings.whatsappTemplateTr}
                      onChange={(e) => update('whatsappTemplateTr', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                </div>
              </Panel>

              <Panel
                title="E-posta Şablonları"
                description="Her bildirim olayı için konu ve içerik metnini ayrı düzenleyin."
                icon={FileText}
              >
                <div className="space-y-5">
                  {EMAIL_TEMPLATES.map((template) => (
                    <div
                      key={template.title}
                      className="grid grid-cols-1 gap-4 border-b border-white/[0.06] pb-5 last:border-0 last:pb-0 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]"
                    >
                      <div>
                        <h4 className="text-xs font-semibold text-white">{template.title}</h4>
                        <p className="mt-1 text-[10px] leading-relaxed text-[#62666d]">
                          {template.description}
                        </p>
                        <div className="mt-3">
                          <Field label="Konu">
                            <input
                              type="text"
                              value={String(settings[template.subjectKey] ?? '')}
                              onChange={(e) =>
                                update(template.subjectKey, e.target.value as never)
                              }
                              placeholder="E-posta konusu"
                              className={inputClass}
                            />
                          </Field>
                        </div>
                      </div>
                      <Field label="İçerik">
                        <textarea
                          rows={4}
                          value={String(settings[template.bodyKey] ?? '')}
                          onChange={(e) => update(template.bodyKey, e.target.value as never)}
                          className={inputClass}
                        />
                      </Field>
                    </div>
                  ))}
                </div>
              </Panel>
            </>
          )}

          {activeSection === 'summary' && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-none border border-white/[0.14] bg-white/[0.045] backdrop-blur-2xl p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                  <div className="flex items-center gap-2 text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-[#8a8f98]">
                    <Smartphone className="h-3.5 w-3.5 text-[#ef223a]" />
                    SMS
                  </div>
                  <div className="mt-3 text-sm font-bold text-[#f7f8f8]">
                    {settings.smsEnabled ? 'Aktif' : 'Kapalı'}
                  </div>
                  <div className="mt-1 text-[10px] text-[#8a8f98]">{settings.smsProvider}</div>
                </div>
                <div className="rounded-none border border-white/[0.14] bg-white/[0.045] backdrop-blur-2xl p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                  <div className="flex items-center gap-2 text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-[#8a8f98]">
                    <Mail className="h-3.5 w-3.5 text-[#ef223a]" />
                    E-posta
                  </div>
                  <div className="mt-3 text-sm font-bold text-[#f7f8f8]">
                    {settings.emailEnabled ? 'Aktif' : 'Kapalı'}
                  </div>
                  <div className="mt-1 text-[10px] text-[#8a8f98]">
                    {settings.smtpHost || 'SMTP tanımlı değil'}
                  </div>
                </div>
                <div className="rounded-none border border-white/[0.14] bg-white/[0.045] backdrop-blur-2xl p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                  <div className="flex items-center gap-2 text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-[#8a8f98]">
                    <MessageSquareText className="h-3.5 w-3.5 text-[#ef223a]" />
                    WhatsApp
                  </div>
                  <div className="mt-3 text-sm font-bold text-[#f7f8f8]">
                    {settings.whatsappAutoResponder ? 'Açık' : 'Kapalı'}
                  </div>
                  <div className="mt-1 text-[10px] text-[#8a8f98]">Otomatik cevap</div>
                </div>
                <div className="rounded-none border border-white/[0.14] bg-white/[0.045] backdrop-blur-2xl p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                  <div className="flex items-center gap-2 text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-[#8a8f98]">
                    <Bell className="h-3.5 w-3.5 text-[#ef223a]" />
                    Bildirimler
                  </div>
                  <div className="mt-3 text-sm font-bold text-[#f7f8f8]">
                    {enabledClientEvents} / {NOTIFICATION_EVENTS.length}
                  </div>
                  <div className="mt-1 text-[10px] text-[#8a8f98]">Aktif müşteri olayı</div>
                </div>
              </div>

              <Panel
                title="Kurulum Durumu"
                description="Kaydetmeden önce temel bağlantı ayarlarını kontrol edin."
                icon={ShieldCheck}
              >
                <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                  <div className="divide-y divide-white/[0.08]">
                    <StatusRow
                      label="SMS sağlayıcısı"
                      value={settings.smsEnabled ? 'Aktif' : 'Kapalı'}
                      ok={settings.smsEnabled}
                    />
                    <StatusRow
                      label="SMS API bilgileri"
                      value={settings.smsApiUser && settings.smsApiKey ? 'Hazır' : 'Eksik'}
                      ok={Boolean(settings.smsApiUser && settings.smsApiKey)}
                    />
                    <StatusRow
                      label="E-posta kanalı"
                      value={settings.emailEnabled ? 'Aktif' : 'Kapalı'}
                      ok={settings.emailEnabled}
                    />
                  </div>
                  <div className="divide-y divide-white/[0.08]">
                    <StatusRow
                      label="SMTP bağlantısı"
                      value={settings.smtpHost && settings.smtpUser ? 'Hazır' : 'Eksik'}
                      ok={Boolean(settings.smtpHost && settings.smtpUser)}
                    />
                    <StatusRow
                      label="WhatsApp otomatik cevap"
                      value={settings.whatsappAutoResponder ? 'Açık' : 'Kapalı'}
                      ok={settings.whatsappAutoResponder}
                    />
                    <StatusRow
                      label="Fatura e-posta"
                      value={settings.billingEmail ? 'Tanımlı' : 'Eksik'}
                      ok={Boolean(settings.billingEmail)}
                    />
                  </div>
                </div>
              </Panel>

              <div className="flex items-start gap-2.5 rounded-none border border-emerald-500/25 bg-emerald-500/[0.06] backdrop-blur-xl p-4">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <p className="text-[11px] leading-relaxed text-emerald-100/80">
                  Bu ekrandaki sağlayıcı ayarları, olay seçimleri ve şablonlar kaydedilir. Gerçek
                  SMS/e-posta gönderimi için sunucu tarafında sağlayıcı bağlantısının ayrıca
                  kurulması gerekir; formu kaydetmek tek başına mesaj göndermez.
                </p>
              </div>
            </>
          )}

          {/* Mobile / bottom save bar */}
          <div className="flex items-center justify-between gap-3 border-t border-white/[0.12] pt-5">
            <div className="flex items-center gap-2 text-[10px] font-mono text-[#8a8f98]">
              <Landmark className="h-3.5 w-3.5 text-[#ef223a]" />
              <span>{activeMeta.label} bölümü düzenleniyor</span>
            </div>
            {saveButton}
          </div>
        </div>
      </div>
    </form>
  );
};
