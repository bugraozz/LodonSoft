import React from 'react';
import { useApp } from '../context/AppContext';
import { Printer, X, CheckCircle, Clock } from 'lucide-react';

export const InvoiceModal: React.FC = () => {
  const { t, activeInvoiceModal, setActiveInvoiceModal, systemSettings } = useApp();

  if (!activeInvoiceModal) return null;

  const inv = activeInvoiceModal;
  const currency = inv.currency || 'TRY';
  const formatMoney = (amount: number) =>
    new Intl.NumberFormat('tr-TR', { style: 'currency', currency }).format(amount);
  const sellerName = inv.sellerName || systemSettings.legalEntityName || systemSettings.companyName;
  const sellerTaxNumber = inv.sellerTaxNumber || systemSettings.taxNumber;
  const sellerTaxOffice = inv.sellerTaxOffice || systemSettings.taxOffice;
  const sellerAddress = inv.sellerAddress || systemSettings.address;
  const sellerEmail = inv.sellerEmail || systemSettings.billingEmail || systemSettings.contactEmail;
  const sellerPhone = inv.sellerPhone || systemSettings.contactPhone || systemSettings.phone;
  const discountTotal =
    inv.discountAmount ??
    inv.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice * ((item.discountRate || 0) / 100),
      0
    );

  const handlePrint = () => window.print();

  return (
    <div className="invoice-modal-root fixed inset-0 z-50 overflow-y-auto bg-[#070809]/90 px-3 py-5 text-zinc-900 backdrop-blur-md sm:px-6 sm:py-8">
      <div className="invoice-modal-content mx-auto w-full max-w-[210mm]">
        <div className="no-print mb-3 flex items-start gap-2.5 rounded-xl border border-amber-300/20 bg-amber-300/[0.08] px-4 py-3 text-xs leading-relaxed text-amber-100/85">
          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
          Bu çıktı panel içi fatura kaydı ve önizlemesidir; GİB&apos;e e-Fatura veya e-Arşiv olarak
          iletilmez.
        </div>

        <article className="invoice-paper relative mx-auto min-h-[297mm] w-full overflow-hidden rounded-[3px] border border-black/[0.08] bg-white px-6 py-8 shadow-[0_36px_110px_-28px_rgba(0,0,0,0.72)] sm:px-10 sm:py-11 lg:px-[18mm] lg:py-[18mm]">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-[#111419]" />

          <button
            type="button"
            onClick={() => setActiveInvoiceModal(null)}
            aria-label="Faturayı kapat"
            className="no-print absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-lg border border-black/[0.08] text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 sm:right-6 sm:top-6"
          >
            <X className="h-4 w-4" />
          </button>

          <header className="flex flex-col justify-between gap-8 border-b border-zinc-200 pb-7 pt-2 sm:flex-row sm:items-start sm:gap-10">
            <div className="min-w-0">
              <img
                src="/lodonsoft-wordmark.png"
                alt="Lodonsoft"
                className="mb-5 h-auto w-40 max-w-[65%] object-contain brightness-0"
              />
              <div className="text-[9px] font-medium uppercase tracking-[0.16em] text-zinc-400">
                {t.invoice.companyTitle}
              </div>
            </div>

            <div className="sm:min-w-[220px] sm:pt-1 sm:text-right">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
                Satış belgesi
              </p>
              <h1 className="mt-1 text-[2rem] font-semibold leading-none tracking-[-0.06em] text-zinc-950">
                FATURA
              </h1>
              <p className="mt-3 break-all font-mono text-sm font-semibold tabular-nums text-zinc-800">
                {inv.invoiceNumber}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 sm:justify-end">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[10px] font-semibold ${
                    inv.status === 'paid'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-amber-200 bg-amber-50 text-amber-800'
                  }`}
                >
                  {inv.status === 'paid' ? (
                    <CheckCircle className="h-3 w-3" />
                  ) : (
                    <Clock className="h-3 w-3" />
                  )}
                  {inv.status === 'paid' ? t.invoice.statusPaid : t.invoice.statusPending}
                </span>
              </div>
            </div>
          </header>

          <section className="grid grid-cols-2 gap-3 border-b border-zinc-200 py-5 sm:gap-5">
            <div className="rounded-lg bg-zinc-50 px-3.5 py-3 sm:px-4">
              <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                Düzenleme tarihi
              </div>
              <div className="mt-1.5 font-mono text-xs font-medium tabular-nums text-zinc-800">
                {inv.issueDate}
              </div>
            </div>
            <div className="rounded-lg bg-zinc-50 px-3.5 py-3 sm:px-4">
              <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                Son ödeme tarihi
              </div>
              <div className="mt-1.5 font-mono text-xs font-medium tabular-nums text-zinc-800">
                {inv.dueDate}
              </div>
            </div>
            {inv.serviceDate && (
              <div className="rounded-lg bg-zinc-50 px-3.5 py-3 sm:px-4">
                <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                  Hizmet / teslim tarihi
                </div>
                <div className="mt-1.5 font-mono text-xs font-medium tabular-nums text-zinc-800">
                  {inv.serviceDate}
                </div>
              </div>
            )}
            {inv.projectCode && (
              <div className="rounded-lg bg-zinc-50 px-3.5 py-3 sm:px-4">
                <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                  Referans
                </div>
                <div className="mt-1.5 font-mono text-xs font-medium text-zinc-800">
                  {inv.projectCode}
                </div>
              </div>
            )}
          </section>

          <section className="grid grid-cols-1 gap-7 border-b border-zinc-200 py-7 sm:grid-cols-2 sm:gap-10">
            <div>
              <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                Satıcı / hizmet sağlayıcı
              </p>
              <div className="text-sm font-semibold text-zinc-900">{sellerName}</div>
              <div className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-zinc-600">
                {sellerAddress && <div>{sellerAddress}</div>}
                {(sellerTaxOffice || sellerTaxNumber) && (
                  <div>
                    {sellerTaxOffice && `${sellerTaxOffice} Vergi Dairesi`}
                    {sellerTaxOffice && sellerTaxNumber && ' · '}
                    {sellerTaxNumber && `VKN ${sellerTaxNumber}`}
                  </div>
                )}
                {inv.sellerMersisNumber && <div>MERSİS {inv.sellerMersisNumber}</div>}
                {sellerEmail && <div className="break-all">{sellerEmail}</div>}
                {sellerPhone && <div>{sellerPhone}</div>}
              </div>
            </div>

            <div>
              <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                {t.invoice.billTo}
              </p>
              <div className="text-sm font-semibold text-zinc-900">{inv.clientCompany}</div>
              <div className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-zinc-600">
                <div>{inv.clientName}</div>
                {inv.clientAddress && <div>{inv.clientAddress}</div>}
                {inv.clientTaxNo && (
                  <div>
                    {inv.clientTaxOffice && `${inv.clientTaxOffice} Vergi Dairesi · `}
                    VKN / TCKN {inv.clientTaxNo}
                  </div>
                )}
                {inv.clientEmail && <div className="break-all">{inv.clientEmail}</div>}
                {inv.clientPhone && <div>{inv.clientPhone}</div>}
              </div>
            </div>
          </section>

          <section className="py-7">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold tracking-tight text-zinc-900">Hizmet detayları</h2>
                <p className="mt-1 text-[10px] text-zinc-500">Tutarlar {currency} cinsindendir.</p>
              </div>
              <span className="font-mono text-[10px] tabular-nums text-zinc-400">
                {String(inv.items.length).padStart(2, '0')} kalem
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left text-[10px]">
                <thead>
                  <tr className="border-y border-zinc-200 bg-zinc-50 text-[9px] uppercase tracking-[0.1em] text-zinc-500">
                    <th className="w-[36%] px-3 py-3 font-semibold">Açıklama</th>
                    <th className="px-2 py-3 text-center font-semibold">Miktar</th>
                    <th className="px-2 py-3 text-center font-semibold">Birim</th>
                    <th className="px-2 py-3 text-right font-semibold">Birim fiyat</th>
                    <th className="px-2 py-3 text-right font-semibold">KDV</th>
                    <th className="px-3 py-3 text-right font-semibold">Tutar</th>
                  </tr>
                </thead>
                <tbody>
                  {inv.items.map((item, idx) => {
                    const lineTotal =
                      item.total -
                      item.total * ((item.discountRate || 0) / 100) +
                      (item.taxAmount ??
                        item.total *
                          (1 - (item.discountRate || 0) / 100) *
                          ((item.taxRate ?? inv.taxRate) / 100));

                    return (
                      <tr
                        key={`${item.description}-${idx}`}
                        className="border-b border-zinc-100 align-top text-zinc-700"
                      >
                        <td className="px-3 py-3.5 text-xs font-medium text-zinc-900">
                          {item.description}
                        </td>
                        <td className="px-2 py-3.5 text-center font-mono tabular-nums">
                          {item.quantity}
                        </td>
                        <td className="px-2 py-3.5 text-center text-zinc-500">{item.unit || 'Adet'}</td>
                        <td className="whitespace-nowrap px-2 py-3.5 text-right font-mono tabular-nums">
                          {formatMoney(item.unitPrice)}
                        </td>
                        <td className="px-2 py-3.5 text-right font-mono tabular-nums">
                          {item.taxRate ?? inv.taxRate}%
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono font-semibold tabular-nums text-zinc-900">
                          {formatMoney(lineTotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="flex justify-end border-t border-zinc-200 pt-5">
            <div className="w-full max-w-[280px] space-y-2.5 text-xs">
              <div className="flex justify-between gap-6 text-zinc-500">
                <span>{t.invoice.subtotal}</span>
                <span className="font-mono tabular-nums text-zinc-700">{formatMoney(inv.subtotal)}</span>
              </div>
              {discountTotal > 0 && (
                <div className="flex justify-between gap-6 text-zinc-500">
                  <span>İndirimler</span>
                  <span className="font-mono tabular-nums text-zinc-700">−{formatMoney(discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between gap-6 text-zinc-500">
                <span>{t.invoice.vat}</span>
                <span className="font-mono tabular-nums text-zinc-700">{formatMoney(inv.taxAmount)}</span>
              </div>
              <div className="mt-3 flex items-end justify-between gap-4 border-t border-zinc-900 pt-3">
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-600">
                  {t.invoice.grandTotal}
                </span>
                <span className="font-mono text-xl font-semibold tracking-tight tabular-nums text-zinc-950">
                  {formatMoney(inv.totalAmount)}
                </span>
              </div>
            </div>
          </section>

          {(inv.paymentTerms || inv.paymentDetails || inv.notes || systemSettings.ipTransferClauseEnabled) && (
            <section className="mt-7 grid grid-cols-1 gap-5 border-t border-zinc-200 pt-5 sm:grid-cols-2">
              {(inv.paymentTerms || inv.paymentDetails) && (
                <div>
                  <h2 className="text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                    Ödeme bilgileri
                  </h2>
                  <div className="mt-2 space-y-1.5 text-[10px] leading-relaxed text-zinc-600">
                    {inv.paymentTerms && <div>{inv.paymentTerms}</div>}
                    {inv.paymentDetails && <div className="break-all font-mono">{inv.paymentDetails}</div>}
                  </div>
                </div>
              )}
              {inv.notes && (
                <div>
                  <h2 className="text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                    Not
                  </h2>
                  <p className="mt-2 whitespace-pre-wrap text-[10px] leading-relaxed text-zinc-600">
                    {inv.notes}
                  </p>
                </div>
              )}
              {systemSettings.ipTransferClauseEnabled && (
                <p className="text-[9px] leading-relaxed text-zinc-500 sm:col-span-2">
                  * Fikri mülkiyet maddesi: Fatura bedeli ödendiğinde projeye ait kaynak kodlar ve
                  tasarım hakları eksiksiz devredilir.
                </p>
              )}
            </section>
          )}

          <footer className="mt-9 border-t border-zinc-200 pt-4 text-[9px] leading-relaxed text-zinc-400">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <div className="font-medium text-zinc-500">{sellerName}</div>
                <div>Bu belge panel içi fatura kaydı ve önizlemesidir.</div>
                <div>GİB e-Fatura / e-Arşiv sistemine iletilmemiştir.</div>
              </div>
              {inv.paidAt && (
                <div className="font-mono text-[9px] text-zinc-500">
                  Ödeme tarihi: {inv.paidAt}
                  {inv.paymentMethod && ` · ${inv.paymentMethod}`}
                </div>
              )}
            </div>
          </footer>

          <div className="no-print mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-5">
            {systemSettings.allowClientInvoiceDownload ? (
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-2 rounded-lg bg-[#111419] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-black"
              >
                <Printer className="h-4 w-4" />
                <span>{t.invoice.printPdf}</span>
              </button>
            ) : (
              <span className="text-[10px] text-zinc-400">(Fatura indirme izni kısıtlanmıştır)</span>
            )}
            <button
              type="button"
              onClick={() => setActiveInvoiceModal(null)}
              className="rounded-lg px-4 py-2.5 text-xs font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
            >
              {t.invoice.close}
            </button>
          </div>
        </article>
      </div>
    </div>
  );
};
