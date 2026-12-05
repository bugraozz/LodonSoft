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
    <div className="min-h-screen bg-[#050506] text-white pt-6 pb-20 px-4 sm:px-6 lg:px-8">
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed top-5 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-4 ${
          toastIsError
            ? 'bg-red-500/15 border border-red-500/35 text-red-200'
            : 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
        }`}>
          {toastIsError
            ? <AlertCircle className="w-4 h-4 text-red-300 shrink-0" />
            : <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
          <span>{toastMessage}</span>
        </div>
      )}
      {logoutError && (
        <div role="alert" className="mx-auto mb-4 flex max-w-7xl items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{logoutError}</span>
        </div>
      )}

      <div className={`${activeTab === 'settings' ? 'w-full' : 'max-w-7xl mx-auto'} space-y-8`}>
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#8a8f98] mb-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Lodonsoft Master Control Panel</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Lodonsoft Yönetim Paneli
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#8a8f98]">
              Portföyü, hizmetleri, randevuları, teklifleri, faturaları ve sistem bildirimlerini yönetin.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => void onLogout()}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-white text-black hover:bg-zinc-200 transition-colors cursor-pointer flex items-center gap-2"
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
        <div className="flex items-center gap-1.5 p-1.5 bg-[#0c0d12] border border-white/[0.08] rounded-2xl overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveTab('portfolio')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'portfolio'
                ? 'bg-white text-black shadow-md'
                : 'text-[#8a8f98] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Portföy Projeleri</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-white/10">
              {portfolioProjects.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('services')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'services'
                ? 'bg-white text-black shadow-md'
                : 'text-[#8a8f98] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Hizmetlerimiz</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-white/10">
              {services.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('appointments')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'appointments'
                ? 'bg-white text-black shadow-md'
                : 'text-[#8a8f98] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Randevular</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-white/10">
              {appointments.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('quotes')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'quotes'
                ? 'bg-white text-black shadow-md'
                : 'text-[#8a8f98] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Teklif Talepleri</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-white/10">
              {quotes.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('invoices')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'invoices'
                ? 'bg-white text-black shadow-md'
                : 'text-[#8a8f98] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Faturalar</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-white/10">
              {invoices.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-white text-black shadow-md'
                : 'text-[#8a8f98] hover:text-white hover:bg-white/[0.04]'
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
              <div>
                <h2 className="text-xl font-bold text-white">Portföy & Vitrin Projeleri</h2>
                <p className="text-xs text-[#8a8f98] mt-1">
                  Ana sayfadaki "Projeler" bölümünde listelenen gerçek çalışmalar.
                </p>
              </div>

              <button
                onClick={() => openPortfolioModal()}
                className="btn-linear-primary px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-black" />
                <span>Yeni Portföy Projesi Ekle</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {portfolioProjects.map((p) => (
                <div
                  key={p.id}
                  className="linear-card rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative aspect-16/10 overflow-hidden bg-black/40 border-b border-white/[0.08]">
                    <img
                      src={p.image}
                      alt={p.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[10px] font-mono text-white border border-white/10">
                      {p.category} · {p.year}
                    </div>
                    {(p.gallery?.length ?? 0) > 0 && (
                      <div className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[10px] font-mono text-zinc-200 border border-white/10 flex items-center gap-1">
                        <Images className="w-3 h-3" />
                        <span>{1 + (p.gallery?.length ?? 0)}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-mono text-[#8a8f98] mb-1">{p.client}</div>
                      <h4 className="text-base font-bold text-white tracking-tight">{p.title}</h4>
                      <p className="text-xs text-[#8a8f98] mt-2 line-clamp-2">{p.summary.tr}</p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-white/[0.06] flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {p.technologies.slice(0, 2).map((tech) => (
                          <span
                            key={tech}
                            className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.04] text-[#8a8f98]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => openPortfolioModal(p)}
                          className="p-1.5 text-zinc-400 hover:text-white hover:bg-white/[0.08] rounded-lg transition-colors cursor-pointer"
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
                          className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
              <div>
                <h2 className="text-xl font-bold text-white">Hizmetlerimiz & Modüller</h2>
                <p className="text-xs text-[#8a8f98] mt-1">
                  Ana sayfadaki "Kabiliyetler & Sistemler" bölümünde yayınlanan hizmet kartları.
                </p>
              </div>

              <button
                onClick={() => openServiceModal()}
                className="btn-linear-primary px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-black" />
                <span>Yeni Hizmet Ekle</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((srv) => (
                <div
                  key={srv.id}
                  className="linear-card rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3 text-xs font-mono text-[#8a8f98]">
                      <span>#{srv.number}</span>
                      <span className="px-2 py-0.5 rounded bg-white/[0.04] text-white">
                        {srv.startingPrice}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-white">{srv.title.tr}</h4>
                    <p className="text-xs text-[#8a8f98] mt-2 line-clamp-3">{srv.shortDesc.tr}</p>

                    <div className="mt-4 pt-3 border-t border-white/[0.06] space-y-1">
                      {srv.deliverables.tr.slice(0, 3).map((d, i) => (
                        <div key={i} className="text-[11px] text-[#8a8f98] flex items-center gap-1.5">
                          <span className="w-1 h-1 rounded-full bg-white/40" />
                          <span className="truncate">{d}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-white/[0.06] flex items-center justify-between text-xs">
                    <span className="text-[#8a8f98] font-mono">{srv.duration.tr}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openServiceModal(srv)}
                        className="p-1.5 text-zinc-400 hover:text-white hover:bg-white/[0.08] rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm('Bu hizmeti silmek istiyor musunuz?')) {
                            void runAdminAction(() => deleteService(srv.id), 'Hizmet silindi.');
                          }
                        }}
                        className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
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
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/[0.08]">
              <div>
                <h2 className="text-xl font-bold text-white">Gelen Randevu Talepleri</h2>
                <p className="text-xs text-[#8a8f98] mt-1">
                  Müşterilerin web sitesi üzerinden oluşturduğu randevular.
                </p>
              </div>
              <label className="relative block w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="search"
                  value={appointmentQuery}
                  onChange={(event) => setAppointmentQuery(event.target.value)}
                  placeholder="Randevularda ara"
                  aria-label="Randevu taleplerinde ara"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0c0d12] py-2.5 pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-white/30"
                />
              </label>
            </div>

            <div className="linear-card rounded-2xl overflow-hidden border border-white/[0.08]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0a0b0e] text-[#8a8f98] font-mono border-b border-white/[0.08]">
                    <tr>
                      <th className="p-4">Takip Kodu</th>
                      <th className="p-4">Müşteri & Şirket</th>
                      <th className="p-4">İletişim</th>
                      <th className="p-4">Hizmet & Tarih</th>
                      <th className="p-4">Durum</th>
                      <th className="p-4 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredAppointments.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-10 text-center text-sm text-zinc-400">
                          {appointments.length === 0
                            ? 'Henüz randevu talebi bulunmuyor.'
                            : 'Aramanızla eşleşen randevu bulunamadı.'}
                        </td>
                      </tr>
                    )}
                    {filteredAppointments.map((apt) => (
                      <tr key={apt.id} className="hover:bg-white/[0.02]">
                        <td className="p-4 font-mono font-semibold text-white">{apt.trackingCode}</td>
                        <td className="p-4">
                          <div className="font-semibold text-white">{apt.clientName}</div>
                          <div className="text-[11px] text-[#8a8f98]">{apt.companyName}</div>
                        </td>
                        <td className="p-4 font-mono text-[11px] text-[#8a8f98]">
                          <div>{apt.email}</div>
                          <div>{apt.phone}</div>
                        </td>
                        <td className="p-4">
                          <div className="text-white">{apt.serviceName}</div>
                          <div className="text-[11px] text-zinc-400 font-mono">
                            {apt.date} · {apt.timeSlot} ({apt.meetingType})
                          </div>
                          {apt.notes && (
                            <div className="mt-1 max-w-xs text-[11px] text-zinc-500 line-clamp-2">
                              Not: {apt.notes}
                            </div>
                          )}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                              apt.status === 'confirmed'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                                : apt.status === 'pending'
                                ? 'bg-amber-500/10 text-amber-300 border border-amber-500/25'
                                : apt.status === 'completed'
                                ? 'bg-blue-500/10 text-blue-300 border border-blue-500/25'
                                : 'bg-red-500/10 text-red-300 border border-red-500/25'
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
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20 cursor-pointer"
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
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-white/[0.04] text-white hover:bg-white/[0.1] border border-white/[0.08] cursor-pointer"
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
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-lg text-red-400 hover:bg-red-500/10 cursor-pointer"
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
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/[0.08]">
              <div>
                <h2 className="text-xl font-bold text-white">Teklif Talepleri & Proje Başvuruları</h2>
                <p className="text-xs text-[#8a8f98] mt-1">
                  İnteraktif teklif sihirbazı üzerinden gönderilen müşteri talepleri.
                </p>
              </div>
              <label className="relative block w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="search"
                  value={quoteQuery}
                  onChange={(event) => setQuoteQuery(event.target.value)}
                  placeholder="Tekliflerde ara"
                  aria-label="Teklif taleplerinde ara"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0c0d12] py-2.5 pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-white/30"
                />
              </label>
            </div>

            <div className="linear-card rounded-2xl overflow-hidden border border-white/[0.08]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0a0b0e] text-[#8a8f98] font-mono border-b border-white/[0.08]">
                    <tr>
                      <th className="p-4">Takip Kodu</th>
                      <th className="p-4">Müşteri</th>
                      <th className="p-4">Bütçe & Süre</th>
                      <th className="p-4">Açıklama</th>
                      <th className="p-4">Durum</th>
                      <th className="p-4 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredQuotes.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-10 text-center text-sm text-zinc-400">
                          {quotes.length === 0
                            ? 'Henüz teklif talebi bulunmuyor.'
                            : 'Aramanızla eşleşen teklif bulunamadı.'}
                        </td>
                      </tr>
                    )}
                    {filteredQuotes.map((q) => (
                      <tr key={q.id} className="hover:bg-white/[0.02]">
                        <td className="p-4 font-mono font-semibold text-white">{q.trackingCode}</td>
                        <td className="p-4">
                          <div className="font-semibold text-white">{q.clientName}</div>
                          <div className="text-[11px] text-[#8a8f98]">{q.companyName}</div>
                          <div className="text-[10px] text-[#5c6068] font-mono">{q.email}</div>
                          <div className="text-[10px] text-[#5c6068] font-mono">{q.phone}</div>
                        </td>
                        <td className="p-4 font-mono">
                          <div className="text-emerald-400 font-semibold">{q.budgetRange}</div>
                          <div className="text-[11px] text-[#8a8f98]">{q.targetTimeline}</div>
                        </td>
                        <td className="p-4 max-w-xs">
                          <p className="text-zinc-300 line-clamp-2">{q.description}</p>
                          {q.selectedServices.length > 0 && (
                            <p className="mt-1 text-[10px] text-zinc-500 line-clamp-1">
                              Hizmetler: {q.selectedServices.map((serviceId) =>
                                services.find((service) => service.id === serviceId)?.title.tr ?? serviceId
                              ).join(', ')}
                            </p>
                          )}
                          {q.features.length > 0 && (
                            <p className="mt-1 text-[10px] text-zinc-500 line-clamp-1">
                              Özellikler: {q.features.join(', ')}
                            </p>
                          )}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase ${
                              q.status === 'accepted'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                : q.status === 'proposal_sent'
                                ? 'bg-blue-500/10 text-blue-300 border border-blue-500/30'
                                : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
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
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-blue-500/10 text-blue-300 hover:bg-blue-500/20 border border-blue-500/30 cursor-pointer"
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
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/30 cursor-pointer"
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
              <div>
                <h2 className="text-xl font-bold text-white">Faturalar & Hakediş Ödemeleri</h2>
                <p className="text-xs text-[#8a8f98] mt-1">
                  Müşteri hakediş faturaları ve tahsilat takibi.
                </p>
              </div>

              <button
                onClick={() => setShowInvoiceComposer(true)}
                className="btn-linear-primary px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-black" />
                <span>Yeni Fatura Oluştur</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="linear-card rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-xs font-bold text-white">{inv.invoiceNumber}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                          inv.status === 'paid'
                            ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {inv.status === 'paid' ? 'Ödendi' : 'Bekliyor'}
                      </span>
                    </div>

                    <div className="text-sm font-semibold text-white">{inv.clientCompany}</div>
                    <div className="text-xs text-[#8a8f98]">{inv.clientName}</div>

                    <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between font-mono">
                      <span className="text-xs text-[#8a8f98]">Genel Toplam:</span>
                      <span className="text-base font-bold text-white">
                        {new Intl.NumberFormat('tr-TR', {
                          style: 'currency',
                          currency: inv.currency || 'TRY',
                        }).format(inv.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-white/[0.06] flex items-center justify-between text-xs">
                    <span className="text-[#5c6068] font-mono">Vade: {inv.dueDate}</span>
                    <div className="flex items-center gap-2">
                      {inv.status !== 'paid' && (
                        <button
                          onClick={() => void runAdminAction(
                            () => markInvoicePaid(inv.id),
                            'Fatura ödendi olarak işaretlendi!'
                          )}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 text-xs font-semibold cursor-pointer"
                        >
                          Ödendi Yap
                        </button>
                      )}
                      <button
                        onClick={() => setActiveInvoiceModal(inv)}
                        className="px-2.5 py-1 rounded-lg bg-white/[0.06] text-white hover:bg-white/[0.12] text-xs font-semibold cursor-pointer"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setShowPortfolioModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0b0c11] border border-white/[0.12] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-base font-bold text-white">
                {editingPortfolioId ? 'Portföy Projesini Düzenle' : 'Yeni Portföy Projesi'}
              </h3>
              <button
                onClick={() => setShowPortfolioModal(false)}
                className="p-1.5 text-[#8a8f98] hover:text-white rounded-lg hover:bg-white/[0.08] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePortfolio} className="space-y-3.5">
              <div>
                <label className="text-xs text-zinc-300 block mb-1 font-medium">Proje Başlığı</label>
                <input
                  type="text"
                  required
                  value={portTitle}
                  onChange={(e) => setPortTitle(e.target.value)}
                  placeholder="Örn: Paycore – Çoklu Para Birimli Ödeme Ağ Geçidi"
                  className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-zinc-300 block mb-1 font-medium">Müşteri Adı</label>
                  <input
                    type="text"
                    required
                    value={portClient}
                    onChange={(e) => setPortClient(e.target.value)}
                    placeholder="Örn: Paycore Financial Ltd."
                    className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="text-xs text-zinc-300 block mb-1 font-medium">Kategori</label>
                  <select
                    value={portCategory}
                    onChange={(e) => setPortCategory(e.target.value as ServiceCategory)}
                    className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden"
                  >
                    <option value="web">Web & Bulut Platformu</option>
                    <option value="mobile">Mobil Uygulama</option>
                    <option value="enterprise">Kurumsal Yazılım / ERP</option>
                    <option value="ai">Yapay Zeka & Veri</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-zinc-300 block mb-1 font-medium">Teslim Yılı</label>
                  <input
                    type="text"
                    required
                    value={portYear}
                    onChange={(e) => setPortYear(e.target.value)}
                    placeholder="2026"
                    className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-300 block mb-1 font-medium">Kapak Görseli URL</label>
                <input
                  type="text"
                  required
                  value={portImage}
                  onChange={(e) => setPortImage(e.target.value)}
                  placeholder="https://images.unsplash.com/... veya /src/assets/..."
                  className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden font-mono"
                />
              </div>

              {/* Çoklu Galeri Görselleri */}
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-zinc-200 font-medium flex items-center gap-1.5">
                    <Images className="w-3.5 h-3.5 text-zinc-400" />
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
                    className="flex-1 bg-[#050506] border border-white/[0.1] rounded-xl px-3 py-2 text-xs text-white focus:outline-hidden font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-white border border-white/[0.1] flex items-center gap-1.5 shrink-0 cursor-pointer"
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
                        className="group relative aspect-16/10 rounded-xl overflow-hidden border border-white/[0.1] bg-[#050506]"
                      >
                        <img src={url} alt={`Galeri ${idx + 1}`} className="w-full h-full object-cover" />
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-mono text-zinc-200">
                          #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => setPortGallery((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-black/80 text-zinc-300 hover:text-red-400 border border-white/10 cursor-pointer"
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
                <label className="text-xs text-zinc-300 block mb-1 font-medium">Özet Açıklama</label>
                <textarea
                  rows={2}
                  value={portSummaryTr}
                  onChange={(e) => setPortSummaryTr(e.target.value)}
                  placeholder="Kart üzerinde gösterilecek kısa açıklama..."
                  className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-300 block mb-1 font-medium">
                  Ölçülebilir Metrikler <span className="text-[#8a8f98] font-normal">(“·” ile ayırın)</span>
                </label>
                <input
                  type="text"
                  value={portMetricsTr}
                  onChange={(e) => setPortMetricsTr(e.target.value)}
                  placeholder="+%140 İşlem Hacmi · 12.000+ Aktif Kullanıcı · %99.99 SLA"
                  className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden font-mono"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-300 block mb-1 font-medium">
                  Mimari Yaklaşım & Vaka Analizi
                </label>
                <textarea
                  rows={3}
                  value={portCaseStudyTr}
                  onChange={(e) => setPortCaseStudyTr(e.target.value)}
                  placeholder="Detay modalında gösterilecek teknik çözüm ve mimari detayları..."
                  className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-300 block mb-1 font-medium">Teknoloji Yığını (Virgülle)</label>
                  <input
                    type="text"
                    value={portTechs}
                    onChange={(e) => setPortTechs(e.target.value)}
                    placeholder="Next.js, TypeScript, PostgreSQL"
                    className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs text-zinc-300 block mb-1 font-medium">Canlı Demo URL (Varsa)</label>
                  <input
                    type="text"
                    value={portDemoUrl}
                    onChange={(e) => setPortDemoUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowPortfolioModal(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-white/[0.06] text-white hover:bg-white/[0.12] cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={isSavingContent}
                  className="btn-linear-primary px-5 py-2 text-xs font-semibold rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-wait"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setShowServiceModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0b0c11] border border-white/[0.12] rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-base font-bold text-white">
                {editingServiceId ? 'Hizmeti Düzenle' : 'Yeni Hizmet Ekle'}
              </h3>
              <button
                onClick={() => setShowServiceModal(false)}
                className="p-1.5 text-[#8a8f98] hover:text-white rounded-lg hover:bg-white/[0.08] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-300 block mb-1 font-medium">Hizmet No</label>
                  <input
                    type="text"
                    required
                    value={srvNumber}
                    onChange={(e) => setSrvNumber(e.target.value)}
                    placeholder="07"
                    className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs text-zinc-300 block mb-1 font-medium">Kategori</label>
                  <select
                    value={srvCategory}
                    onChange={(e) => setSrvCategory(e.target.value as ServiceCategory)}
                    className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden"
                  >
                    <option value="web">Web & Bulut</option>
                    <option value="mobile">Mobil Uygulama</option>
                    <option value="enterprise">Kurumsal / ERP</option>
                    <option value="ai">Yapay Zeka</option>
                    <option value="cloud">DevOps & Güvenlik</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-300 block mb-1 font-medium">Hizmet Başlığı</label>
                <input
                  type="text"
                  required
                  value={srvTitleTr}
                  onChange={(e) => setSrvTitleTr(e.target.value)}
                  placeholder="Örn: Siber Güvenlik & Penetrasyon Testleri"
                  className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-300 block mb-1 font-medium">Başlangıç Fiyatı</label>
                  <input
                    type="text"
                    value={srvPrice}
                    onChange={(e) => setSrvPrice(e.target.value)}
                    placeholder="₺50.000"
                    className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs text-zinc-300 block mb-1 font-medium">Tahmini Süre</label>
                  <input
                    type="text"
                    value={srvDuration}
                    onChange={(e) => setSrvDuration(e.target.value)}
                    placeholder="3 - 6 Hafta"
                    className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-300 block mb-1 font-medium">Kısa Açıklama</label>
                <textarea
                  rows={2}
                  value={srvShortDesc}
                  onChange={(e) => setSrvShortDesc(e.target.value)}
                  placeholder="Hizmet kartında listelenecek açıklama..."
                  className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-300 block mb-1 font-medium">
                  Çıktılar & Teslimatlar (Her satıra bir madde)
                </label>
                <textarea
                  rows={3}
                  value={srvDeliverables}
                  onChange={(e) => setSrvDeliverables(e.target.value)}
                  className="w-full bg-[#050506] border border-white/[0.1] rounded-xl p-2.5 text-xs text-white focus:outline-hidden font-mono"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowServiceModal(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-white/[0.06] text-white hover:bg-white/[0.12] cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={isSavingContent}
                  className="btn-linear-primary px-5 py-2 text-xs font-semibold rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-wait"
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
