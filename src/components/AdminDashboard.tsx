import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { AdminStatsSummary } from './AdminStatsSummary';
import { AdminSettingsPanel } from './AdminSettingsPanel';
import { InvoiceComposer } from './InvoiceComposer';
import {
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  Calendar,
  FileText,
  Receipt,
  Settings,
  X,
  LogOut,
  AlertCircle,
  Search,
  Briefcase,
  Code2,
  Images,
} from 'lucide-react';
import {
  ProjectItem,
  ServiceItem,
  ServiceCategory,
  AppointmentStatus,
  QuoteStatus,
  SystemSettings,
} from '../types';

export const AdminDashboard: React.FC<{
  onLogout: () => Promise<void>;
  logoutError?: string;
}> = ({ onLogout, logoutError }) => {
  const {
    t,
    portfolioProjects,
    addPortfolioProject,
    updatePortfolioProject,
    deletePortfolioProject,
    services,
    addService,
    updateService,
    deleteService,
    appointments,
    updateAppointmentStatus,
    quotes,
    updateQuoteStatus,
    invoices,
    createInvoice,
    markInvoicePaid,
    setActiveInvoiceModal,
    systemSettings,
    updateSystemSettings,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'portfolio' | 'services' | 'appointments' | 'quotes' | 'invoices' | 'settings'
  >('appointments');

  // Success toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastIsError, setToastIsError] = useState(false);
  const showToast = (msg: string) => {
    setToastIsError(false);
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };
  const showErrorToast = (error: unknown) => {
    setToastIsError(true);
    setToastMessage(error instanceof Error ? error.message : 'İşlem tamamlanamadı.');
    setTimeout(() => setToastMessage(null), 5000);
  };
  const runAdminAction = async (action: () => Promise<void>, successMessage: string) => {
    try {
      await action();
      showToast(successMessage);
    } catch (error) {
      showErrorToast(error);
    }
  };
  const [isSavingContent, setIsSavingContent] = useState(false);
  const [appointmentQuery, setAppointmentQuery] = useState('');
  const [quoteQuery, setQuoteQuery] = useState('');
  const [showInvoiceComposer, setShowInvoiceComposer] = useState(false);
  const [settingsSaveError, setSettingsSaveError] = useState<string | null>(null);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // ==========================================
  // TAB 2: PORTFOLIO STATE
  // ==========================================
  const [showPortfolioModal, setShowPortfolioModal] = useState(false);
  const [editingPortfolioId, setEditingPortfolioId] = useState<string | null>(null);
  const [portTitle, setPortTitle] = useState('');
  const [portClient, setPortClient] = useState('');
  const [portCategory, setPortCategory] = useState<ServiceCategory>('web');
  const [portImage, setPortImage] = useState(
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1000&auto=format&fit=crop'
  );
  const [portGallery, setPortGallery] = useState<string[]>([]);
  const [portNewGalleryUrl, setPortNewGalleryUrl] = useState('');
  const [portYear, setPortYear] = useState('2026');
  const [portSummaryTr, setPortSummaryTr] = useState('');
  const [portMetricsTr, setPortMetricsTr] = useState('');
  const [portCaseStudyTr, setPortCaseStudyTr] = useState('');
  const [portTechs, setPortTechs] = useState('React, TypeScript, Node.js, PostgreSQL');
  const [portDemoUrl, setPortDemoUrl] = useState('');

  const openPortfolioModal = (project?: ProjectItem) => {
    if (project) {
      setEditingPortfolioId(project.id);
      setPortTitle(project.title);
      setPortClient(project.client);
      setPortCategory(project.category);
      setPortImage(project.image);
      setPortGallery(project.gallery ?? []);
      setPortNewGalleryUrl('');
      setPortYear(project.year);
      setPortSummaryTr(project.summary.tr);
      setPortMetricsTr(project.metrics.tr);
      setPortCaseStudyTr(project.caseStudy.tr);
      setPortTechs(project.technologies.join(', '));
      setPortDemoUrl(project.demoUrl || '');
    } else {
      setEditingPortfolioId(null);
      setPortTitle('');
      setPortClient('');
      setPortCategory('web');
      setPortImage(
        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1000&auto=format&fit=crop'
      );
      setPortGallery([]);
      setPortNewGalleryUrl('');
      setPortYear(new Date().getFullYear().toString());
      setPortSummaryTr('');
      setPortMetricsTr('');
      setPortCaseStudyTr('');
      setPortTechs('Next.js, TypeScript, PostgreSQL');
      setPortDemoUrl('');
    }
    setShowPortfolioModal(true);
  };

  const handleAddGalleryUrl = () => {
    const trimmed = portNewGalleryUrl.trim();
    if (!trimmed) return;
    setPortGallery((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setPortNewGalleryUrl('');
  };

  const handleSavePortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    const techs = portTechs.split(',').map((t) => t.trim()).filter(Boolean);
    const pendingExtra = portNewGalleryUrl.trim();
    const cleanedGallery = Array.from(
      new Set(
        [...portGallery, ...(pendingExtra ? [pendingExtra] : [])]
          .map((item) => item.trim())
          .filter((item) => Boolean(item) && item !== portImage.trim())
      )
    );
    const metricsText = portMetricsTr.trim() || 'Yüksek Performans & Güvenilirlik';
    const caseStudyText = portCaseStudyTr.trim() || portSummaryTr;
    const catLabel =
      portCategory === 'web'
        ? { tr: 'Web & Bulut Mimarisi', en: 'Web & Cloud Architecture' }
        : portCategory === 'mobile'
        ? { tr: 'Mobil Uygulama', en: 'Mobile App' }
        : portCategory === 'ai'
        ? { tr: 'Yapay Zeka & Veri', en: 'AI & Data' }
        : { tr: 'Kurumsal Yazılım', en: 'Enterprise Software' };

    setIsSavingContent(true);
    try {
      const projectData = {
        title: portTitle,
        client: portClient,
        category: portCategory,
        categoryLabel: catLabel,
        image: portImage.trim(),
        gallery: cleanedGallery,
        year: portYear,
        summary: { tr: portSummaryTr, en: portSummaryTr },
        metrics: { tr: metricsText, en: metricsText },
        technologies: techs,
        demoUrl: portDemoUrl || undefined,
        caseStudy: { tr: caseStudyText, en: caseStudyText },
      };

      if (editingPortfolioId) {
        await updatePortfolioProject(editingPortfolioId, projectData);
        showToast('Portföy projesi güncellendi!');
      } else {
        await addPortfolioProject(projectData);
        showToast('Yeni portföy projesi eklendi!');
      }
      setShowPortfolioModal(false);
    } catch (error) {
      showErrorToast(error);
    } finally {
      setIsSavingContent(false);
    }
  };

  // ==========================================
  // TAB 3: SERVICES STATE
  // ==========================================
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [srvNumber, setSrvNumber] = useState('07');
  const [srvTitleTr, setSrvTitleTr] = useState('');
  const [srvCategory, setSrvCategory] = useState<ServiceCategory>('web');
  const [srvPrice, setSrvPrice] = useState('₺50.000');
  const [srvDuration, setSrvDuration] = useState('3 - 6 Hafta');
  const [srvShortDesc, setSrvShortDesc] = useState('');
  const [srvDeliverables, setSrvDeliverables] = useState(
    'Mikroservis Mimarisi\nREST & GraphQL API Katmanı\nOtomatik Test & CI/CD'
  );

  const openServiceModal = (srv?: ServiceItem) => {
    if (srv) {
      setEditingServiceId(srv.id);
      setSrvNumber(srv.number);
      setSrvTitleTr(srv.title.tr);
      setSrvCategory(srv.category);
      setSrvPrice(srv.startingPrice);
      setSrvDuration(srv.duration.tr);
      setSrvShortDesc(srv.shortDesc.tr);
      setSrvDeliverables(srv.deliverables.tr.join('\n'));
    } else {
      setEditingServiceId(null);
      setSrvNumber(String(services.length + 1).padStart(2, '0'));
      setSrvTitleTr('');
      setSrvCategory('web');
      setSrvPrice('₺60.000');
      setSrvDuration('4 - 8 Hafta');
      setSrvShortDesc('');
      setSrvDeliverables('Mimari Analiz\nModern Arayüz\nAPI Entegrasyonu');
    }
    setShowServiceModal(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    const deliverablesList = srvDeliverables.split('\n').map((d) => d.trim()).filter(Boolean);

    setIsSavingContent(true);
    try {
      const serviceData = {
        number: srvNumber,
        category: srvCategory,
        title: { tr: srvTitleTr, en: srvTitleTr },
        startingPrice: srvPrice,
        duration: { tr: srvDuration, en: srvDuration },
        shortDesc: { tr: srvShortDesc, en: srvShortDesc },
        longDesc: { tr: srvShortDesc, en: srvShortDesc },
        deliverables: { tr: deliverablesList, en: deliverablesList },
      };

      if (editingServiceId) {
        await updateService(editingServiceId, serviceData);
        showToast('Hizmet başarıyla güncellendi!');
      } else {
        await addService({
          ...serviceData,
          technologies: ['React', 'Node.js', 'PostgreSQL', 'Docker'],
        });
        showToast('Yeni hizmet başarıyla eklendi!');
      }
      setShowServiceModal(false);
    } catch (error) {
      showErrorToast(error);
    } finally {
      setIsSavingContent(false);
    }
  };

  // ==========================================
  // TAB 7: SETTINGS STATE
  // ==========================================
  const [settingsForm, setSettingsForm] = useState<SystemSettings>(() => ({ ...systemSettings }));

  useEffect(() => {
    setSettingsForm({ ...systemSettings });
  }, [systemSettings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    setSettingsSaveError(null);
    try {
      await updateSystemSettings(settingsForm);
      showToast('Sistem ayarları başarıyla kaydedildi!');
    } catch (error) {
      setSettingsSaveError(error instanceof Error ? error.message : 'Ayarlar kaydedilemedi. Lütfen tekrar deneyin.');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const searchTerm = (query: string) => query.trim().toLocaleLowerCase();
  const filteredAppointments = appointments.filter((appointment) =>
    [
      appointment.clientName,
      appointment.companyName,
      appointment.email,
      appointment.phone,
      appointment.serviceName,
      appointment.trackingCode,
      appointment.notes,
    ].some((value) => value?.toLocaleLowerCase().includes(searchTerm(appointmentQuery)))
  );
  const filteredQuotes = quotes.filter((quote) =>
    [
      quote.clientName,
      quote.companyName,
      quote.email,
      quote.phone,
      quote.budgetRange,
      quote.targetTimeline,
      quote.description,
      quote.trackingCode,
      ...quote.selectedServices,
      ...quote.features,
    ].some((value) => value?.toLocaleLowerCase().includes(searchTerm(quoteQuery)))
  );

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0d1025] text-white pt-6 pb-20 px-4 sm:px-6 lg:px-8">
      {/* Website-matched #ef223a atmospheric top & bottom glows */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -left-[16%] top-[-520px] h-[900px] w-[900px] rounded-full opacity-55"
          style={{
            backgroundImage:
              'radial-gradient(closest-side at 50% 50%, rgba(239, 34, 58, 0.72), rgba(239, 34, 58, 0))',
          }}
        />
        <div
          className="absolute left-1/2 -translate-x-1/2 top-[-540px] h-[880px] w-[960px] rounded-full opacity-50"
          style={{
            backgroundImage:
              'radial-gradient(closest-side at 50% 50%, rgba(239, 34, 58, 0.68), rgba(239, 34, 58, 0))',
          }}
        />
        <div
          className="absolute -right-[16%] top-[-520px] h-[900px] w-[900px] rounded-full opacity-55"
          style={{
            backgroundImage:
              'radial-gradient(closest-side at 50% 50%, rgba(239, 34, 58, 0.72), rgba(239, 34, 58, 0))',
          }}
        />
        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-[-260px] h-[360px] w-[120%] max-w-[1600px] rounded-full opacity-45"
          style={{
            backgroundImage:
              'radial-gradient(closest-side at 50% 50%, rgba(239, 34, 58, 0.55), rgba(239, 34, 58, 0))',
          }}
        />
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed top-5 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-none text-sm font-medium shadow-2xl backdrop-blur-2xl animate-in fade-in slide-in-from-top-4 ${
          toastIsError
            ? 'bg-[#ef223a]/15 border border-[#ef223a]/40 text-red-200'
            : 'bg-white/[0.08] border border-emerald-400/40 text-emerald-300'
        }`}>
          {toastIsError
            ? <AlertCircle className="w-4 h-4 text-[#ef223a] shrink-0" />
            : <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
          <span>{toastMessage}</span>
        </div>
      )}
      {logoutError && (
        <div role="alert" className="relative z-10 mx-auto mb-4 flex max-w-7xl items-center gap-2 rounded-none border border-[#ef223a]/35 bg-[#ef223a]/10 px-4 py-3 text-sm text-red-200 backdrop-blur-xl">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#ef223a]" />
          <span>{logoutError}</span>
        </div>
      )}

      <div className={`relative z-10 ${activeTab === 'settings' ? 'w-full' : 'max-w-7xl mx-auto'} space-y-8`}>
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/[0.12]">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-[#8a8f98] mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ef223a] shadow-[0_0_10px_rgba(239,34,58,0.85)]" />
              <span>Lodonsoft Master Control Panel</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#f7f8f8] tracking-tight">
              Lodonsoft Yönetim Paneli
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-[#c4cad4]/80">
              Portföyü, hizmetleri, randevuları, teklifleri, faturaları ve sistem bildirimlerini yönetin.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => void onLogout()}
              className="btn-linear-primary px-4 py-2.5 text-xs font-semibold rounded-none cursor-pointer flex items-center gap-2"
            >
              <LogOut className="w-3.5 h-3.5" />
              Güvenli Çıkış
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* ÖZET İSTATİSTİK KARTLARI (EXECUTIVE STATS SUMMARY)       */}
        {/* ======================================================== */}
        <AdminStatsSummary onSelectTab={(tab) => setActiveTab(tab)} activeTab={activeTab} />

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1.5 bg-white/[0.05] backdrop-blur-xl border border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] rounded-none overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveTab('portfolio')}
            className={`flex items-center gap-2 px-4 py-2 rounded-none text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'portfolio'
                ? 'bg-white text-black shadow-xs'
                : 'text-[#c4cad4] hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Portföy Projeleri</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-none ${activeTab === 'portfolio' ? 'bg-black/10 text-black' : 'bg-white/[0.08] text-[#c4cad4]'}`}>
              {portfolioProjects.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('services')}
            className={`flex items-center gap-2 px-4 py-2 rounded-none text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'services'
                ? 'bg-white text-black shadow-xs'
                : 'text-[#c4cad4] hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Hizmetlerimiz</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-none ${activeTab === 'services' ? 'bg-black/10 text-black' : 'bg-white/[0.08] text-[#c4cad4]'}`}>
              {services.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('appointments')}
            className={`flex items-center gap-2 px-4 py-2 rounded-none text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'appointments'
                ? 'bg-white text-black shadow-xs'
                : 'text-[#c4cad4] hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Randevular</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-none ${activeTab === 'appointments' ? 'bg-black/10 text-black' : 'bg-white/[0.08] text-[#c4cad4]'}`}>
              {appointments.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('quotes')}
            className={`flex items-center gap-2 px-4 py-2 rounded-none text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'quotes'
                ? 'bg-white text-black shadow-xs'
                : 'text-[#c4cad4] hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Teklif Talepleri</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-none ${activeTab === 'quotes' ? 'bg-black/10 text-black' : 'bg-white/[0.08] text-[#c4cad4]'}`}>
              {quotes.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('invoices')}
            className={`flex items-center gap-2 px-4 py-2 rounded-none text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'invoices'
                ? 'bg-white text-black shadow-xs'
                : 'text-[#c4cad4] hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Faturalar</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-none ${activeTab === 'invoices' ? 'bg-black/10 text-black' : 'bg-white/[0.08] text-[#c4cad4]'}`}>
              {invoices.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-4 py-2 rounded-none text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-white text-black shadow-xs'
                : 'text-[#c4cad4] hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Sistem Ayarları</span>
          </button>
        </div>

        {/* ======================================================== */}
        {/* TAB 2: PORTFOLIO MANAGEMENT                              */}
        {/* ======================================================== */}
        {activeTab === 'portfolio' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.12]">
              <div>
                <h2 className="text-xl font-bold text-[#f7f8f8] tracking-tight">Portföy & Vitrin Projeleri</h2>
                <p className="text-xs text-[#8a8f98] mt-1">
                  Ana sayfadaki "Projeler" bölümünde listelenen gerçek çalışmalar.
                </p>
              </div>

              <button
                onClick={() => openPortfolioModal()}
                className="btn-linear-primary px-4 py-2.5 text-xs font-semibold rounded-none flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-black" />
                <span>Yeni Portföy Projesi Ekle</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {portfolioProjects.map((p) => (
                <div
                  key={p.id}
                  className="bg-white/[0.045] hover:bg-white/[0.065] backdrop-blur-2xl border border-white/[0.14] hover:border-white/[0.24] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.14)] rounded-none overflow-hidden flex flex-col justify-between transition-all"
                >
                  <div className="relative aspect-16/10 overflow-hidden bg-[#0d1025]/70 border-b border-white/[0.12]">
                    <img
                      src={p.image}
                      alt={p.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-none bg-[#0d1025]/80 backdrop-blur-md text-[10px] font-mono uppercase tracking-[0.14em] text-white border border-white/[0.16]">
                      {p.category} · {p.year}
                    </div>
                    {(p.gallery?.length ?? 0) > 0 && (
                      <div className="absolute top-3 right-3 px-2 py-0.5 rounded-none bg-[#0d1025]/80 backdrop-blur-md text-[10px] font-mono text-[#c4cad4] border border-white/[0.16] flex items-center gap-1">
                        <Images className="w-3 h-3" />
                        <span>{1 + (p.gallery?.length ?? 0)}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#8a8f98] mb-1">{p.client}</div>
                      <h4 className="text-base font-bold text-[#f7f8f8] tracking-tight">{p.title}</h4>
                      <p className="text-xs text-[#c4cad4]/80 mt-2 line-clamp-2 leading-relaxed">{p.summary.tr}</p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-white/[0.10] flex items-center justify-between">
                      <div className="flex flex-wrap gap-1.5">
                        {p.technologies.slice(0, 2).map((tech) => (
                          <span
                            key={tech}
                            className="text-[10px] font-mono px-2 py-0.5 rounded-none border border-white/[0.12] bg-white/[0.04] text-[#c4cad4]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => openPortfolioModal(p)}
                          className="p-1.5 text-[#c4cad4] hover:text-white hover:bg-white/[0.10] border border-transparent hover:border-white/[0.16] rounded-none transition-colors cursor-pointer"
                          title="Düzenle"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm('Bu projeyi portföyden silmek istiyor musunuz?')) {
                              void runAdminAction(
                                () => deletePortfolioProject(p.id),
                                'Proje silindi.'
                              );
                            }
                          }}
                          className="p-1.5 text-[#c4cad4] hover:text-red-300 hover:bg-[#ef223a]/15 border border-transparent hover:border-[#ef223a]/35 rounded-none transition-colors cursor-pointer"
                          title="Sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: SERVICES MANAGEMENT                               */}
        {/* ======================================================== */}
        {activeTab === 'services' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.12]">
              <div>
                <h2 className="text-xl font-bold text-[#f7f8f8] tracking-tight">Hizmetlerimiz & Modüller</h2>
                <p className="text-xs text-[#8a8f98] mt-1">
                  Ana sayfadaki "Kabiliyetler & Sistemler" bölümünde yayınlanan hizmet kartları.
                </p>
              </div>

              <button
                onClick={() => openServiceModal()}
                className="btn-linear-primary px-4 py-2.5 text-xs font-semibold rounded-none flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-black" />
                <span>Yeni Hizmet Ekle</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((srv) => (
                <div
                  key={srv.id}
                  className="bg-white/[0.045] hover:bg-white/[0.065] backdrop-blur-2xl border border-white/[0.14] hover:border-white/[0.24] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.14)] rounded-none p-6 flex flex-col justify-between transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3 text-xs font-mono text-[#8a8f98]">
                      <span>#{srv.number}</span>
                      <span className="px-2 py-0.5 rounded-none border border-white/[0.12] bg-white/[0.05] text-white">
                        {srv.startingPrice}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-[#f7f8f8] tracking-tight">{srv.title.tr}</h4>
                    <p className="text-xs text-[#c4cad4]/80 mt-2 line-clamp-3 leading-relaxed">{srv.shortDesc.tr}</p>

                    <div className="mt-4 pt-3 border-t border-white/[0.10] space-y-1.5">
                      {srv.deliverables.tr.slice(0, 3).map((d, i) => (
                        <div key={i} className="text-[11px] text-[#c4cad4]/80 flex items-center gap-2">
                          <span className="w-1 h-1 rounded-full bg-[#ef223a]" />
                          <span className="truncate">{d}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-white/[0.10] flex items-center justify-between text-xs">
                    <span className="text-[#8a8f98] font-mono">{srv.duration.tr}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openServiceModal(srv)}
                        className="p-1.5 text-[#c4cad4] hover:text-white hover:bg-white/[0.10] border border-transparent hover:border-white/[0.16] rounded-none transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm('Bu hizmeti silmek istiyor musunuz?')) {
                            void runAdminAction(() => deleteService(srv.id), 'Hizmet silindi.');
                          }
                        }}
                        className="p-1.5 text-[#c4cad4] hover:text-red-300 hover:bg-[#ef223a]/15 border border-transparent hover:border-[#ef223a]/35 rounded-none transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: APPOINTMENTS                                      */}
        {/* ======================================================== */}
        {activeTab === 'appointments' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/[0.12]">
              <div>
                <h2 className="text-xl font-bold text-[#f7f8f8] tracking-tight">Gelen Randevu Talepleri</h2>
                <p className="text-xs text-[#8a8f98] mt-1">
                  Müşterilerin web sitesi üzerinden oluşturduğu randevular.
                </p>
              </div>
              <label className="relative block w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8a8f98]" />
                <input
                  type="search"
                  value={appointmentQuery}
                  onChange={(event) => setAppointmentQuery(event.target.value)}
                  placeholder="Randevularda ara"
                  aria-label="Randevu taleplerinde ara"
                  className="w-full rounded-none border border-white/[0.14] bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] backdrop-blur-xl py-2.5 pl-9 pr-3 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] outline-none focus:border-white/[0.32] transition-colors"
                />
              </label>
            </div>

            <div className="bg-white/[0.045] backdrop-blur-2xl rounded-none overflow-hidden border border-white/[0.14] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.14)]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.04] text-[#8a8f98] font-mono uppercase tracking-[0.12em] text-[10px] border-b border-white/[0.12]">
                    <tr>
                      <th className="p-4">Takip Kodu</th>
                      <th className="p-4">Müşteri & Şirket</th>
                      <th className="p-4">İletişim</th>
                      <th className="p-4">Hizmet & Tarih</th>
                      <th className="p-4">Durum</th>
                      <th className="p-4 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.08]">
                    {filteredAppointments.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-10 text-center text-sm text-[#8a8f98]">
                          {appointments.length === 0
                            ? 'Henüz randevu talebi bulunmuyor.'
                            : 'Aramanızla eşleşen randevu bulunamadı.'}
                        </td>
                      </tr>
                    )}
                    {filteredAppointments.map((apt) => (
                      <tr key={apt.id} className="hover:bg-white/[0.04] transition-colors">
                        <td className="p-4 font-mono font-semibold text-white">{apt.trackingCode}</td>
                        <td className="p-4">
                          <div className="font-semibold text-[#f7f8f8]">{apt.clientName}</div>
                          <div className="text-[11px] text-[#8a8f98]">{apt.companyName}</div>
                        </td>
                        <td className="p-4 font-mono text-[11px] text-[#c4cad4]/80">
                          <div>{apt.email}</div>
                          <div>{apt.phone}</div>
                        </td>
                        <td className="p-4">
                          <div className="text-[#f7f8f8]">{apt.serviceName}</div>
                          <div className="text-[11px] text-[#c4cad4]/75 font-mono">
                            {apt.date} · {apt.timeSlot} ({apt.meetingType})
                          </div>
                          {apt.notes && (
                            <div className="mt-1 max-w-xs text-[11px] text-[#8a8f98] line-clamp-2">
                              Not: {apt.notes}
                            </div>
                          )}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-1 rounded-none text-[10px] font-mono font-bold uppercase tracking-wider ${
                              apt.status === 'confirmed'
                                ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                                : apt.status === 'pending'
                                ? 'bg-amber-500/10 text-amber-200 border border-amber-500/30'
                                : apt.status === 'completed'
                                ? 'bg-white/[0.08] text-white border border-white/[0.18]'
                                : 'bg-[#ef223a]/15 text-red-200 border border-[#ef223a]/35'
                            }`}
                          >
                            {apt.status}
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          {apt.status === 'pending' && (
                            <button
                              onClick={() => void runAdminAction(
                                () => updateAppointmentStatus(apt.id, 'confirmed'),
                                'Randevu onaylandı!'
                              )}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-none bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20 cursor-pointer"
                            >
                              Onayla
                            </button>
                          )}
                          {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                            <button
                              onClick={() => void runAdminAction(
                                () => updateAppointmentStatus(apt.id, 'completed'),
                                'Randevu tamamlandı!'
                              )}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-none bg-white/[0.05] text-white hover:bg-white/[0.12] border border-white/[0.14] cursor-pointer"
                            >
                              Tamamla
                            </button>
                          )}
                          {apt.status !== 'cancelled' && (
                            <button
                              onClick={() => void runAdminAction(
                                () => updateAppointmentStatus(apt.id, 'cancelled'),
                                'Randevu iptal edildi.'
                              )}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-none text-red-300 hover:bg-[#ef223a]/15 border border-transparent hover:border-[#ef223a]/35 cursor-pointer"
                            >
                              İptal
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 5: QUOTES                                            */}
        {/* ======================================================== */}
        {activeTab === 'quotes' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/[0.12]">
              <div>
                <h2 className="text-xl font-bold text-[#f7f8f8] tracking-tight">Teklif Talepleri & Proje Başvuruları</h2>
                <p className="text-xs text-[#8a8f98] mt-1">
                  İnteraktif teklif sihirbazı üzerinden gönderilen müşteri talepleri.
                </p>
              </div>
              <label className="relative block w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8a8f98]" />
                <input
                  type="search"
                  value={quoteQuery}
                  onChange={(event) => setQuoteQuery(event.target.value)}
                  placeholder="Tekliflerde ara"
                  aria-label="Teklif taleplerinde ara"
                  className="w-full rounded-none border border-white/[0.14] bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] backdrop-blur-xl py-2.5 pl-9 pr-3 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] outline-none focus:border-white/[0.32] transition-colors"
                />
              </label>
            </div>

            <div className="bg-white/[0.045] backdrop-blur-2xl rounded-none overflow-hidden border border-white/[0.14] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.14)]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.04] text-[#8a8f98] font-mono uppercase tracking-[0.12em] text-[10px] border-b border-white/[0.12]">
                    <tr>
                      <th className="p-4">Takip Kodu</th>
                      <th className="p-4">Müşteri</th>
                      <th className="p-4">Bütçe & Süre</th>
                      <th className="p-4">Açıklama</th>
                      <th className="p-4">Durum</th>
                      <th className="p-4 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.08]">
                    {filteredQuotes.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-10 text-center text-sm text-[#8a8f98]">
                          {quotes.length === 0
                            ? 'Henüz teklif talebi bulunmuyor.'
                            : 'Aramanızla eşleşen teklif bulunamadı.'}
                        </td>
                      </tr>
                    )}
                    {filteredQuotes.map((q) => (
                      <tr key={q.id} className="hover:bg-white/[0.04] transition-colors">
                        <td className="p-4 font-mono font-semibold text-white">{q.trackingCode}</td>
                        <td className="p-4">
                          <div className="font-semibold text-[#f7f8f8]">{q.clientName}</div>
                          <div className="text-[11px] text-[#8a8f98]">{q.companyName}</div>
                          <div className="text-[10px] text-[#c4cad4]/65 font-mono">{q.email}</div>
                          <div className="text-[10px] text-[#c4cad4]/65 font-mono">{q.phone}</div>
                        </td>
                        <td className="p-4 font-mono">
                          <div className="text-emerald-300 font-semibold">{q.budgetRange}</div>
                          <div className="text-[11px] text-[#8a8f98]">{q.targetTimeline}</div>
                        </td>
                        <td className="p-4 max-w-xs">
                          <p className="text-[#c4cad4] line-clamp-2">{q.description}</p>
                          {q.selectedServices.length > 0 && (
                            <p className="mt-1 text-[10px] text-[#8a8f98] line-clamp-1">
                              Hizmetler: {q.selectedServices.map((serviceId) =>
                                services.find((service) => service.id === serviceId)?.title.tr ?? serviceId
                              ).join(', ')}
                            </p>
                          )}
                          {q.features.length > 0 && (
                            <p className="mt-1 text-[10px] text-[#8a8f98] line-clamp-1">
                              Özellikler: {q.features.join(', ')}
                            </p>
                          )}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-1 rounded-none text-[10px] font-mono font-bold uppercase tracking-wider ${
                              q.status === 'accepted'
                                ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                                : q.status === 'proposal_sent'
                                ? 'bg-white/[0.08] text-white border border-white/[0.18]'
                                : 'bg-amber-500/10 text-amber-200 border border-amber-500/30'
                            }`}
                          >
                            {q.status}
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          {q.status === 'pending' && (
                            <button
                              onClick={() => void runAdminAction(
                                () => updateQuoteStatus(q.id, 'proposal_sent'),
                                'Teklif gönderildi olarak işaretlendi!'
                              )}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-none bg-white/[0.06] text-white hover:bg-white/[0.12] border border-white/[0.16] cursor-pointer"
                            >
                              Teklif İletildi
                            </button>
                          )}
                          {q.status !== 'accepted' && (
                            <button
                              onClick={() => void runAdminAction(
                                () => updateQuoteStatus(q.id, 'accepted'),
                                'Teklif onaylandı olarak işaretlendi!'
                              )}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-none bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/30 cursor-pointer"
                            >
                              Kabul Edildi
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 6: INVOICES                                          */}
        {/* ======================================================== */}
        {activeTab === 'invoices' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.12]">
              <div>
                <h2 className="text-xl font-bold text-[#f7f8f8] tracking-tight">Faturalar & Hakediş Ödemeleri</h2>
                <p className="text-xs text-[#8a8f98] mt-1">
                  Müşteri hakediş faturaları ve tahsilat takibi.
                </p>
              </div>

              <button
                onClick={() => setShowInvoiceComposer(true)}
                className="btn-linear-primary px-4 py-2.5 text-xs font-semibold rounded-none flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-black" />
                <span>Yeni Fatura Oluştur</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="bg-white/[0.045] hover:bg-white/[0.065] backdrop-blur-2xl border border-white/[0.14] hover:border-white/[0.24] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.14)] rounded-none p-6 flex flex-col justify-between transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-xs font-bold text-white">{inv.invoiceNumber}</span>
                      <span
                        className={`px-2 py-0.5 rounded-none text-[10px] font-mono font-bold uppercase tracking-wider ${
                          inv.status === 'paid'
                            ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-200 border border-amber-500/30'
                        }`}
                      >
                        {inv.status === 'paid' ? 'Ödendi' : 'Bekliyor'}
                      </span>
                    </div>

                    <div className="text-sm font-semibold text-[#f7f8f8]">{inv.clientCompany}</div>
                    <div className="text-xs text-[#8a8f98]">{inv.clientName}</div>

                    <div className="mt-4 pt-3 border-t border-white/[0.10] flex items-center justify-between font-mono">
                      <span className="text-xs text-[#8a8f98]">Genel Toplam:</span>
                      <span className="text-base font-bold text-white">
                        {new Intl.NumberFormat('tr-TR', {
                          style: 'currency',
                          currency: inv.currency || 'TRY',
                        }).format(inv.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-white/[0.10] flex items-center justify-between text-xs">
                    <span className="text-[#8a8f98] font-mono">Vade: {inv.dueDate}</span>
                    <div className="flex items-center gap-2">
                      {inv.status !== 'paid' && (
                        <button
                          onClick={() => void runAdminAction(
                            () => markInvoicePaid(inv.id),
                            'Fatura ödendi olarak işaretlendi!'
                          )}
                          className="px-2.5 py-1 rounded-none bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20 text-xs font-semibold cursor-pointer"
                        >
                          Ödendi Yap
                        </button>
                      )}
                      <button
                        onClick={() => setActiveInvoiceModal(inv)}
                        className="px-2.5 py-1 rounded-none bg-white/[0.06] border border-white/[0.14] text-white hover:bg-white/[0.12] text-xs font-semibold cursor-pointer"
                      >
                        Görüntüle
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 7: SETTINGS                                          */}
        {/* ======================================================== */}
        {activeTab === 'settings' && (
          <AdminSettingsPanel
            settings={settingsForm}
            onChange={setSettingsForm}
            onSubmit={handleSaveSettings}
            isSaving={isSavingSettings}
            saveError={settingsSaveError}
          />
        )}
      </div>

      {/* ======================================================== */}
      {/* MODAL: ADD/EDIT PORTFOLIO                                */}
      {/* ======================================================== */}
      {showPortfolioModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050714]/80 backdrop-blur-md"
          onClick={() => setShowPortfolioModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0d1025]/85 backdrop-blur-2xl border border-white/[0.16] rounded-none max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.16)] space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.12]">
              <h3 className="text-base font-bold text-[#f7f8f8] tracking-tight">
                {editingPortfolioId ? 'Portföy Projesini Düzenle' : 'Yeni Portföy Projesi'}
              </h3>
              <button
                onClick={() => setShowPortfolioModal(false)}
                className="p-1.5 text-[#8a8f98] hover:text-white rounded-none hover:bg-white/[0.08] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePortfolio} className="space-y-3.5">
              <div>
                <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">Proje Başlığı</label>
                <input
                  type="text"
                  required
                  value={portTitle}
                  onChange={(e) => setPortTitle(e.target.value)}
                  placeholder="Örn: Paycore – Çoklu Para Birimli Ödeme Ağ Geçidi"
                  className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">Müşteri Adı</label>
                  <input
                    type="text"
                    required
                    value={portClient}
                    onChange={(e) => setPortClient(e.target.value)}
                    placeholder="Örn: Paycore Financial Ltd."
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">Kategori</label>
                  <select
                    value={portCategory}
                    onChange={(e) => setPortCategory(e.target.value as ServiceCategory)}
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] focus:outline-hidden transition-colors"
                  >
                    <option value="web" className="bg-[#0d1025] text-white">Web & Bulut Platformu</option>
                    <option value="mobile" className="bg-[#0d1025] text-white">Mobil Uygulama</option>
                    <option value="enterprise" className="bg-[#0d1025] text-white">Kurumsal Yazılım / ERP</option>
                    <option value="ai" className="bg-[#0d1025] text-white">Yapay Zeka & Veri</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">Teslim Yılı</label>
                  <input
                    type="text"
                    required
                    value={portYear}
                    onChange={(e) => setPortYear(e.target.value)}
                    placeholder="2026"
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden font-mono transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">Kapak Görseli URL</label>
                <input
                  type="text"
                  required
                  value={portImage}
                  onChange={(e) => setPortImage(e.target.value)}
                  placeholder="https://images.unsplash.com/... veya /src/assets/..."
                  className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden font-mono transition-colors"
                />
              </div>

              {/* Çoklu Galeri Görselleri */}
              <div className="rounded-none border border-white/[0.12] bg-white/[0.035] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-[#f7f8f8] font-medium flex items-center gap-1.5">
                    <Images className="w-3.5 h-3.5 text-[#8a8f98]" />
                    <span>Ek Galeri Görselleri ({portGallery.length})</span>
                  </label>
                  <span className="text-[10px] font-mono text-[#8a8f98]">Detay modalında çoklu galeri</span>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={portNewGalleryUrl}
                    onChange={(e) => setPortNewGalleryUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddGalleryUrl();
                      }
                    }}
                    placeholder="Ek görsel URL'si yapıştırın ve Ekle'ye basın..."
                    className="flex-1 bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none px-3 py-2 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden font-mono transition-colors"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    className="px-3.5 py-2 text-xs font-semibold rounded-none bg-white/[0.08] hover:bg-white/[0.14] text-white border border-white/[0.14] flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ekle</span>
                  </button>
                </div>

                {portGallery.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                    {portGallery.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="group relative aspect-16/10 rounded-none overflow-hidden border border-white/[0.12] bg-[#0d1025]"
                      >
                        <img src={url} alt={`Galeri ${idx + 1}`} className="w-full h-full object-cover" />
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-none bg-[#0d1025]/80 text-[10px] font-mono text-zinc-200">
                          #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => setPortGallery((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-1.5 right-1.5 p-1 rounded-none bg-[#0d1025]/85 text-zinc-300 hover:text-red-300 border border-white/[0.16] cursor-pointer"
                          title="Görseli kaldır"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">Özet Açıklama</label>
                <textarea
                  rows={2}
                  value={portSummaryTr}
                  onChange={(e) => setPortSummaryTr(e.target.value)}
                  placeholder="Kart üzerinde gösterilecek kısa açıklama..."
                  className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden transition-colors"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">
                  Ölçülebilir Metrikler <span className="normal-case text-[#8a8f98] font-normal">(“·” ile ayırın)</span>
                </label>
                <input
                  type="text"
                  value={portMetricsTr}
                  onChange={(e) => setPortMetricsTr(e.target.value)}
                  placeholder="+%140 İşlem Hacmi · 12.000+ Aktif Kullanıcı · %99.99 SLA"
                  className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden font-mono transition-colors"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">
                  Mimari Yaklaşım & Vaka Analizi
                </label>
                <textarea
                  rows={3}
                  value={portCaseStudyTr}
                  onChange={(e) => setPortCaseStudyTr(e.target.value)}
                  placeholder="Detay modalında gösterilecek teknik çözüm ve mimari detayları..."
                  className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">Teknoloji Yığını (Virgülle)</label>
                  <input
                    type="text"
                    value={portTechs}
                    onChange={(e) => setPortTechs(e.target.value)}
                    placeholder="Next.js, TypeScript, PostgreSQL"
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden font-mono transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">Canlı Demo URL (Varsa)</label>
                  <input
                    type="text"
                    value={portDemoUrl}
                    onChange={(e) => setPortDemoUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden font-mono transition-colors"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowPortfolioModal(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-none bg-white/[0.05] border border-white/[0.14] text-white hover:bg-white/[0.12] cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={isSavingContent}
                  className="btn-linear-primary px-5 py-2 text-xs font-semibold rounded-none cursor-pointer disabled:opacity-50 disabled:cursor-wait"
                >
                  {isSavingContent ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: ADD/EDIT SERVICE                                  */}
      {/* ======================================================== */}
      {showServiceModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050714]/80 backdrop-blur-md"
          onClick={() => setShowServiceModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0d1025]/85 backdrop-blur-2xl border border-white/[0.16] rounded-none max-w-lg w-full p-6 sm:p-7 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.16)] space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.12]">
              <h3 className="text-base font-bold text-[#f7f8f8] tracking-tight">
                {editingServiceId ? 'Hizmeti Düzenle' : 'Yeni Hizmet Ekle'}
              </h3>
              <button
                onClick={() => setShowServiceModal(false)}
                className="p-1.5 text-[#8a8f98] hover:text-white rounded-none hover:bg-white/[0.08] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">Hizmet No</label>
                  <input
                    type="text"
                    required
                    value={srvNumber}
                    onChange={(e) => setSrvNumber(e.target.value)}
                    placeholder="07"
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden font-mono transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">Kategori</label>
                  <select
                    value={srvCategory}
                    onChange={(e) => setSrvCategory(e.target.value as ServiceCategory)}
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] focus:outline-hidden transition-colors"
                  >
                    <option value="web" className="bg-[#0d1025] text-white">Web & Bulut</option>
                    <option value="mobile" className="bg-[#0d1025] text-white">Mobil Uygulama</option>
                    <option value="enterprise" className="bg-[#0d1025] text-white">Kurumsal / ERP</option>
                    <option value="ai" className="bg-[#0d1025] text-white">Yapay Zeka</option>
                    <option value="cloud" className="bg-[#0d1025] text-white">DevOps & Güvenlik</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">Hizmet Başlığı</label>
                <input
                  type="text"
                  required
                  value={srvTitleTr}
                  onChange={(e) => setSrvTitleTr(e.target.value)}
                  placeholder="Örn: Siber Güvenlik & Penetrasyon Testleri"
                  className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">Başlangıç Fiyatı</label>
                  <input
                    type="text"
                    value={srvPrice}
                    onChange={(e) => setSrvPrice(e.target.value)}
                    placeholder="₺50.000"
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden font-mono transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">Tahmini Süre</label>
                  <input
                    type="text"
                    value={srvDuration}
                    onChange={(e) => setSrvDuration(e.target.value)}
                    placeholder="3 - 6 Hafta"
                    className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden font-mono transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">Kısa Açıklama</label>
                <textarea
                  rows={2}
                  value={srvShortDesc}
                  onChange={(e) => setSrvShortDesc(e.target.value)}
                  placeholder="Hizmet kartında listelenecek açıklama..."
                  className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden transition-colors"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#8a8f98] uppercase tracking-wider block mb-1.5 font-semibold">
                  Çıktılar & Teslimatlar (Her satıra bir madde)
                </label>
                <textarea
                  rows={3}
                  value={srvDeliverables}
                  onChange={(e) => setSrvDeliverables(e.target.value)}
                  className="w-full bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] border border-white/[0.12] focus:border-white/[0.32] rounded-none p-2.5 text-xs text-[#f7f8f8] placeholder:text-[#8a8f98] focus:outline-hidden font-mono transition-colors"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowServiceModal(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-none bg-white/[0.05] border border-white/[0.14] text-white hover:bg-white/[0.12] cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={isSavingContent}
                  className="btn-linear-primary px-5 py-2 text-xs font-semibold rounded-none cursor-pointer disabled:opacity-50 disabled:cursor-wait"
                >
                  {isSavingContent ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showInvoiceComposer && (
        <InvoiceComposer
          settings={systemSettings}
          onClose={() => setShowInvoiceComposer(false)}
          onSave={async (draft) => {
            const invoice = await createInvoice(draft);
            setShowInvoiceComposer(false);
            setActiveInvoiceModal(invoice);
            showToast('Fatura kaydedildi; önizleme açıldı.');
            return invoice;
          }}
        />
      )}
    </div>
  );
};
