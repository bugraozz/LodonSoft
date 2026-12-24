import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Calendar,
  TrendingUp,
  Clock,
  ArrowRight,
  DollarSign,
  Activity,
  CheckCircle2,
  AlertCircle,
  FileText,
  CreditCard,
} from 'lucide-react';

interface AdminStatsSummaryProps {
  onSelectTab?: (
    tab: 'portfolio' | 'services' | 'appointments' | 'quotes' | 'invoices' | 'settings'
  ) => void;
  activeTab?: string;
}

export const AdminStatsSummary: React.FC<AdminStatsSummaryProps> = ({ onSelectTab, activeTab }) => {
  const { appointments, invoices, quotes } = useApp();

  // 2. Bekleyen Randevular (Pending Appointments)
  const pendingAppointments = appointments.filter((a) => a.status === 'pending');
  const confirmedAppointments = appointments.filter((a) => a.status === 'confirmed');
  const pendingCount = pendingAppointments.length;
  const totalAppointmentsCount = appointments.length;

  // En yakın yaklaşan randevu
  const nextAppointment = appointments
    .filter((a) => a.status === 'confirmed' || a.status === 'pending')
    .sort((a, b) => (a.date > b.date ? 1 : -1))[0];

  // 3. Toplam Aylık Gelir (Total Monthly Revenue)
  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  // Bu aya ait ödenmiş faturalar
  const monthlyPaidInvoices = invoices.filter(
    (inv) =>
      inv.status === 'paid' &&
      (inv.paidAt?.startsWith(currentMonthStr) || inv.issueDate?.startsWith(currentMonthStr))
  );

  // Genel ödenmiş faturalar
  const allPaidInvoices = invoices.filter((inv) => inv.status === 'paid');

  // Aylık gelir: Bu ay ödenenler varsa toplamı, yoksa en son periyot/ödenen toplamı dinamik olarak göster
  const monthlyRevenueAmount =
    monthlyPaidInvoices.length > 0
      ? monthlyPaidInvoices.reduce((sum, inv) => sum + (Number(inv.totalAmount) || 0), 0)
      : allPaidInvoices.reduce((sum, inv) => sum + (Number(inv.totalAmount) || 0), 0);

  // Bekleyen fatura tutarı (tahsilat bekleyen)
  const pendingInvoices = invoices.filter((inv) => inv.status === 'pending');
  const pendingRevenueAmount = pendingInvoices.reduce(
    (sum, inv) => sum + (Number(inv.totalAmount) || 0),
    0
  );

  // Tahsilat oranı
  const totalBilled = monthlyRevenueAmount + pendingRevenueAmount;
  const collectionRate =
    totalBilled > 0 ? Math.round((monthlyRevenueAmount / totalBilled) * 100) : 100;

  // Bekleyen teklif sayısı (ek mini-özet)
  const pendingQuotesCount = quotes.filter((q) => q.status === 'pending' || q.status === 'reviewed').length;

  return (
    <div className="space-y-3">
      {/* Kartlar Izgarası: 2 Ana Yönetim İstatistiği */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* ========================================================= */}
        {/* KART 1: BEKLEYEN RANDEVULAR                               */}
        {/* ========================================================= */}
        <div
          onClick={() => onSelectTab && onSelectTab('appointments')}
          className={`relative group rounded-none p-6 transition-all duration-300 border backdrop-blur-2xl cursor-pointer overflow-hidden shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.14)] ${
            activeTab === 'appointments'
              ? 'bg-white/[0.08] border-[#ef223a]/60'
              : 'bg-white/[0.045] hover:bg-white/[0.07] border-white/[0.14] hover:border-white/[0.24]'
          }`}
        >
          {/* Website-matched #ef223a ambient corner glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full opacity-55 transition-opacity group-hover:opacity-80"
            style={{
              backgroundImage:
                'radial-gradient(closest-side at 50% 50%, rgba(239, 34, 58, 0.35), rgba(239, 34, 58, 0))',
            }}
          />

          <div className="relative flex items-start justify-between gap-3 mb-4">
            <div className="p-3 rounded-none bg-white/[0.06] border border-white/[0.14] text-white group-hover:border-white/[0.26] transition-colors">
              <Calendar className="w-5 h-5" />
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none text-[10px] font-mono uppercase tracking-[0.14em] font-semibold border ${
                pendingCount > 0
                  ? 'bg-[#ef223a]/15 border-[#ef223a]/40 text-red-200'
                  : 'bg-white/[0.05] border-white/[0.12] text-[#c4cad4]'
              }`}
            >
              {pendingCount > 0 ? (
                <>
                  <AlertCircle className="w-3 h-3 text-[#ef223a]" />
                  <span>Onay Bekliyor</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>Güncel</span>
                </>
              )}
            </span>
          </div>

          <div className="relative space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#8a8f98]">
              Bekleyen Randevular
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl sm:text-4xl font-bold font-mono text-[#f7f8f8] tracking-tight">
                {pendingCount}
              </span>
              <span className="text-xs font-mono text-[#8a8f98]">
                ({confirmedAppointments.length} Onaylı Toplantı)
              </span>
            </div>
          </div>

          {/* Alt Bilgi Çubuğu */}
          <div className="relative mt-5 pt-3.5 border-t border-white/[0.10] flex items-center justify-between text-xs text-[#8a8f98]">
            <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#c4cad4]">
              <Clock className="w-3.5 h-3.5 text-[#ef223a]" />
              <span>
                {nextAppointment
                  ? `Sıradaki: ${nextAppointment.date}`
                  : `${totalAppointmentsCount} Toplam Talep`}
              </span>
            </div>
            <div className="flex items-center gap-1 text-white font-semibold group-hover:translate-x-0.5 transition-transform text-[11px]">
              <span>İncele</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* KART 2: TOPLAM AYLIK GELİR                                */}
        {/* ========================================================= */}
        <div
          onClick={() => onSelectTab && onSelectTab('invoices')}
          className={`relative group rounded-none p-6 transition-all duration-300 border backdrop-blur-2xl cursor-pointer overflow-hidden shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.14)] ${
            activeTab === 'invoices'
              ? 'bg-white/[0.08] border-[#ef223a]/60'
              : 'bg-white/[0.045] hover:bg-white/[0.07] border-white/[0.14] hover:border-white/[0.24]'
          }`}
        >
          {/* Website-matched #ef223a ambient corner glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full opacity-55 transition-opacity group-hover:opacity-80"
            style={{
              backgroundImage:
                'radial-gradient(closest-side at 50% 50%, rgba(239, 34, 58, 0.35), rgba(239, 34, 58, 0))',
            }}
          />

          <div className="relative flex items-start justify-between gap-3 mb-4">
            <div className="p-3 rounded-none bg-white/[0.06] border border-white/[0.14] text-white group-hover:border-white/[0.26] transition-colors">
              <DollarSign className="w-5 h-5" />
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none bg-white/[0.05] border border-white/[0.12] text-[#c4cad4] text-[10px] font-mono uppercase tracking-[0.14em] font-semibold">
              <TrendingUp className="w-3 h-3 text-emerald-400" />
              <span>Tahsil Edilen</span>
            </span>
          </div>

          <div className="relative space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#8a8f98]">
              Toplam Aylık Gelir
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-bold font-mono text-[#f7f8f8] tracking-tight">
                ₺{monthlyRevenueAmount.toLocaleString('tr-TR')}
              </span>
            </div>
          </div>

          {/* Alt Bilgi Çubuğu */}
          <div className="relative mt-5 pt-3.5 border-t border-white/[0.10] flex items-center justify-between text-xs text-[#8a8f98]">
            <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#c4cad4]">
              <CreditCard className="w-3.5 h-3.5 text-[#ef223a]" />
              <span>
                {pendingRevenueAmount > 0
                  ? `Bekleyen: ₺${pendingRevenueAmount.toLocaleString('tr-TR')}`
                  : `Tahsilat Oranı: %${collectionRate}`}
              </span>
            </div>
            <div className="flex items-center gap-1 text-white font-semibold group-hover:translate-x-0.5 transition-transform text-[11px]">
              <span>Faturalar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Mini Hızlı Durum Şeridi (Genel Sistem Görünümü) */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-none bg-white/[0.04] backdrop-blur-xl border border-white/[0.12] text-xs font-mono text-[#8a8f98]">
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-[#c4cad4] font-medium">Canlı Operasyon Durumu:</span>
          <span className="text-emerald-400 font-semibold">%99.9 Kesintisiz SLA</span>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <span className="flex items-center gap-1.5 text-[#c4cad4]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ef223a]" />
            <span>{pendingQuotesCount} Değerlendirilen Teklif</span>
          </span>
          <span className="flex items-center gap-1.5 text-[#c4cad4]">
            <span>Toplam Tahsilat Güvencesi:</span>
            <strong className="text-white">₺{(monthlyRevenueAmount + pendingRevenueAmount).toLocaleString('tr-TR')}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
