import React, { useMemo, useState } from 'react';
import { AlertCircle, FileText, Plus, Trash2, X } from 'lucide-react';
import { Invoice, InvoiceDraft, SystemSettings } from '../types';

interface InvoiceComposerProps {
  settings: SystemSettings;
  onClose: () => void;
  onSave: (draft: InvoiceDraft) => Promise<Invoice>;
}

interface InvoiceLineForm {
  description: string;
  quantity: string;
  unit: string;
  unitPrice: string;
  taxRate: string;
  discountRate: string;
}

const getLocalDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

const formatMoney = (value: number, currency: InvoiceDraft['currency']) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency }).format(value);

const inputClass =
  'w-full rounded-none border border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] px-3 py-2.5 text-sm text-[#f7f8f8] placeholder:text-[#8a8f98] outline-none transition focus:border-white/[0.32]';

const labelClass = 'mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f98]';

export const InvoiceComposer: React.FC<InvoiceComposerProps> = ({ settings, onClose, onSave }) => {
  const today = getLocalDate(new Date());
  const initialDueDate = new Date();
  initialDueDate.setDate(initialDueDate.getDate() + 14);

  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState(getLocalDate(initialDueDate));
  const [serviceDate, setServiceDate] = useState('');
  const [currency, setCurrency] = useState<InvoiceDraft['currency']>(settings.defaultCurrency);
  const [projectCode, setProjectCode] = useState('');
  const [sellerName, setSellerName] = useState(settings.legalEntityName || settings.companyName || '');
  const [sellerTaxNumber, setSellerTaxNumber] = useState(settings.taxNumber || '');
  const [sellerTaxOffice, setSellerTaxOffice] = useState(settings.taxOffice || '');
  const [sellerMersisNumber, setSellerMersisNumber] = useState(settings.mersisNumber || '');
  const [sellerAddress, setSellerAddress] = useState(settings.address || '');
  const [sellerEmail, setSellerEmail] = useState(settings.billingEmail || settings.contactEmail || '');
  const [sellerPhone, setSellerPhone] = useState(settings.contactPhone || settings.phone || '');
  const [clientName, setClientName] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [clientTaxNo, setClientTaxNo] = useState('');
  const [clientTaxOffice, setClientTaxOffice] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Fatura tarihinden itibaren 14 gün içinde');
  const [paymentDetails, setPaymentDetails] = useState(
    [settings.bankName, settings.bankIban].filter(Boolean).join(' · ')
  );
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<InvoiceLineForm[]>([
    {
      description: '',
      quantity: '1',
      unit: 'Adet',
      unitPrice: '',
      taxRate: String(settings.defaultTaxRate ?? 20),
      discountRate: '0',
    },
  ]);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const totals = useMemo(() => {
    const lineTotals = items.map((item) => {
      const quantity = Number(item.quantity) || 0;
      const unitPrice = Number(item.unitPrice) || 0;
      const taxRate = Number(item.taxRate) || 0;
      const discountRate = Number(item.discountRate) || 0;
      const gross = roundMoney(quantity * unitPrice);
      const net = roundMoney(gross * (1 - discountRate / 100));
      const tax = roundMoney(net * (taxRate / 100));
      return { net, tax, gross };
    });

    return {
      subtotal: roundMoney(lineTotals.reduce((sum, line) => sum + line.gross, 0)),
      discount: roundMoney(lineTotals.reduce((sum, line) => sum + line.gross - line.net, 0)),
      tax: roundMoney(lineTotals.reduce((sum, line) => sum + line.tax, 0)),
      total: roundMoney(lineTotals.reduce((sum, line) => sum + line.net + line.tax, 0)),
    };
  }, [items]);

  const updateItem = (index: number, field: keyof InvoiceLineForm, value: string) => {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      )
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setIsSaving(true);

    try {
      const draft: InvoiceDraft = {
        invoiceNumber: invoiceNumber.trim(),
        issueDate,
        dueDate,
        serviceDate: serviceDate || undefined,
        currency,
        projectCode: projectCode.trim() || undefined,
        sellerName: sellerName.trim(),
        sellerTaxNumber: sellerTaxNumber.trim(),
        sellerTaxOffice: sellerTaxOffice.trim(),
        sellerMersisNumber: sellerMersisNumber.trim() || undefined,
        sellerAddress: sellerAddress.trim(),
        sellerEmail: sellerEmail.trim(),
        sellerPhone: sellerPhone.trim(),
        clientName: clientName.trim(),
        clientCompany: clientCompany.trim(),
        clientTaxNo: clientTaxNo.trim(),
        clientTaxOffice: clientTaxOffice.trim(),
        clientAddress: clientAddress.trim(),
        clientEmail: clientEmail.trim(),
        clientPhone: clientPhone.trim(),
        paymentTerms: paymentTerms.trim(),
        paymentDetails: paymentDetails.trim(),
        notes: notes.trim(),
        items: items.map((item) => ({
          description: item.description.trim(),
          quantity: Number(item.quantity),
          unit: item.unit.trim() || 'Adet',
          unitPrice: Number(item.unitPrice),
          taxRate: Number(item.taxRate),
          discountRate: Number(item.discountRate) || 0,
          total: 0,
        })),
      };

      await onSave(draft);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Fatura kaydedilemedi.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-[#0d1025]/95 p-3 text-white backdrop-blur-2xl sm:p-6">
      <div className="mx-auto max-w-7xl">
        <header className="mb-5 flex items-center justify-between gap-4 border-b border-white/[0.12] pb-5">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-none border border-white/[0.14] bg-white/[0.06] text-white">
              <FileText className="h-5 w-5 text-[#ef223a]" />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#8a8f98]">
                Finans · Yeni belge
              </div>
              <h2 className="mt-0.5 text-xl font-bold tracking-tight text-[#f7f8f8] sm:text-2xl">Fatura oluştur</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-none border border-white/[0.14] bg-white/[0.05] p-2 text-[#c4cad4] transition hover:bg-white/[0.10] hover:text-white cursor-pointer"
            aria-label="Fatura formunu kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div role="note" className="mb-5 flex gap-3 rounded-none border border-amber-300/25 bg-amber-300/[0.06] backdrop-blur-xl p-4 text-xs leading-relaxed text-amber-100/85">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
          <p>
            Bu panel fatura kaydını ve yazdırılabilir önizlemeyi oluşturur; GİB&apos;e e-Fatura veya
            e-Arşiv gönderimi yapmaz. Resmî belge numarası, vergi uygulaması ve istisna/tevkifat
            bilgilerini GİB portalınız veya mali müşavirinizle doğrulayın.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-5">
            <section className="rounded-none border border-white/[0.14] bg-white/[0.045] backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] p-4 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold tracking-tight text-[#f7f8f8]">Belge bilgileri</h3>
                  <p className="mt-1 text-xs text-[#8a8f98]">Seri/sıra, tarih ve ödeme vadesi</p>
                </div>
                <span className="rounded-none border border-white/[0.14] bg-white/[0.05] px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.14em] text-[#c4cad4]">
                  Satış faturası
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label>
                  <span className={labelClass}>Fatura seri / sıra no *</span>
                  <input required value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} placeholder="Örn. LS2026-0001" className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>Düzenleme tarihi *</span>
                  <input required type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>Vade tarihi *</span>
                  <input required type="date" min={issueDate} value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>Hizmet / teslim tarihi</span>
                  <input type="date" value={serviceDate} onChange={(e) => setServiceDate(e.target.value)} className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>Para birimi</span>
                  <select value={currency} onChange={(e) => setCurrency(e.target.value as InvoiceDraft['currency'])} className={inputClass}>
                    <option value="TRY" className="bg-[#0d1025] text-white">TRY · Türk lirası</option>
                    <option value="USD" className="bg-[#0d1025] text-white">USD · ABD doları</option>
                    <option value="EUR" className="bg-[#0d1025] text-white">EUR · Euro</option>
                    <option value="GBP" className="bg-[#0d1025] text-white">GBP · İngiliz sterlini</option>
                  </select>
                </label>
                <label>
                  <span className={labelClass}>Proje / referans kodu</span>
                  <input value={projectCode} onChange={(e) => setProjectCode(e.target.value)} placeholder="İsteğe bağlı" className={inputClass} />
                </label>
              </div>
            </section>

            <section className="rounded-none border border-white/[0.14] bg-white/[0.045] backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] p-4 sm:p-6">
              <div className="mb-4">
                <h3 className="text-sm font-bold tracking-tight text-[#f7f8f8]">Satıcı / hizmet sağlayıcı</h3>
                <p className="mt-1 text-xs text-[#8a8f98]">Şirket kayıtlarından ön doldurulur; belgeye özel düzenlenebilir.</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="sm:col-span-2">
                  <span className={labelClass}>Ticari unvan *</span>
                  <input required value={sellerName} onChange={(e) => setSellerName(e.target.value)} className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>Vergi kimlik no *</span>
                  <input required value={sellerTaxNumber} onChange={(e) => setSellerTaxNumber(e.target.value)} className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>Vergi dairesi *</span>
                  <input required value={sellerTaxOffice} onChange={(e) => setSellerTaxOffice(e.target.value)} className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>MERSİS no</span>
                  <input value={sellerMersisNumber} onChange={(e) => setSellerMersisNumber(e.target.value)} className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>E-posta</span>
                  <input type="email" value={sellerEmail} onChange={(e) => setSellerEmail(e.target.value)} className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>Telefon</span>
                  <input value={sellerPhone} onChange={(e) => setSellerPhone(e.target.value)} className={inputClass} />
                </label>
                <label className="sm:col-span-2">
                  <span className={labelClass}>İş yeri adresi *</span>
                  <textarea required rows={2} value={sellerAddress} onChange={(e) => setSellerAddress(e.target.value)} className={inputClass} />
                </label>
              </div>
            </section>

            <section className="rounded-none border border-white/[0.14] bg-white/[0.045] backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] p-4 sm:p-6">
              <div className="mb-4">
                <h3 className="text-sm font-bold tracking-tight text-[#f7f8f8]">Alıcı / müşteri</h3>
                <p className="mt-1 text-xs text-[#8a8f98]">Faturanın kesileceği kişi veya kurumun bilgileri</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label>
                  <span className={labelClass}>Yetkili / alıcı adı *</span>
                  <input required value={clientName} onChange={(e) => setClientName(e.target.value)} className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>Fatura unvanı *</span>
                  <input required value={clientCompany} onChange={(e) => setClientCompany(e.target.value)} className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>VKN / TCKN *</span>
                  <input required value={clientTaxNo} onChange={(e) => setClientTaxNo(e.target.value)} className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>Vergi dairesi</span>
                  <input value={clientTaxOffice} onChange={(e) => setClientTaxOffice(e.target.value)} className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>E-posta</span>
                  <input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>Telefon</span>
                  <input value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} className={inputClass} />
                </label>
                <label className="sm:col-span-2">
                  <span className={labelClass}>Fatura adresi *</span>
                  <textarea required rows={2} value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} className={inputClass} />
                </label>
              </div>
            </section>

            <section className="rounded-none border border-white/[0.14] bg-white/[0.045] backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] p-4 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold tracking-tight text-[#f7f8f8]">Mal / hizmet kalemleri</h3>
                  <p className="mt-1 text-xs text-[#8a8f98]">Her satırda miktar, birim fiyat, indirim ve KDV oranı</p>
                </div>
                <button
                  type="button"
                  onClick={() => setItems((current) => [...current, {
                    description: '',
                    quantity: '1',
                    unit: 'Adet',
                    unitPrice: '',
                    taxRate: String(settings.defaultTaxRate ?? 20),
                    discountRate: '0',
                  }])}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-none border border-white/[0.14] bg-white/[0.05] px-3 py-2 text-xs font-medium text-white transition hover:bg-white/[0.10] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Kalem ekle
                </button>
              </div>
              <div className="space-y-3">
                {items.map((item, index) => {
                  const quantity = Number(item.quantity) || 0;
                  const unitPrice = Number(item.unitPrice) || 0;
                  const discountRate = Number(item.discountRate) || 0;
                  const net = roundMoney(quantity * unitPrice * (1 - discountRate / 100));
                  return (
                    <div key={index} className="rounded-none border border-white/[0.10] bg-white/[0.03] p-3 sm:p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-[#8a8f98]">Kalem {String(index + 1).padStart(2, '0')}</span>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                            className="rounded-none p-1.5 text-[#8a8f98] transition hover:bg-[#ef223a]/15 hover:text-red-300 cursor-pointer"
                            aria-label={`Kalem ${index + 1} sil`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-3 lg:grid-cols-12">
                        <label className="col-span-2 lg:col-span-4">
                          <span className={labelClass}>Açıklama *</span>
                          <input required value={item.description} onChange={(e) => updateItem(index, 'description', e.target.value)} placeholder="Örn. Web yazılım geliştirme hizmeti" className={inputClass} />
                        </label>
                        <label className="lg:col-span-1">
                          <span className={labelClass}>Miktar *</span>
                          <input required type="number" min="0.001" step="0.001" value={item.quantity} onChange={(e) => updateItem(index, 'quantity', e.target.value)} className={inputClass} />
                        </label>
                        <label className="lg:col-span-1">
                          <span className={labelClass}>Birim</span>
                          <input value={item.unit} onChange={(e) => updateItem(index, 'unit', e.target.value)} className={inputClass} />
                        </label>
                        <label className="lg:col-span-2">
                          <span className={labelClass}>Birim fiyat *</span>
                          <input required type="number" min="0" step="0.01" value={item.unitPrice} onChange={(e) => updateItem(index, 'unitPrice', e.target.value)} placeholder="0.00" className={inputClass} />
                        </label>
                        <label className="lg:col-span-1">
                          <span className={labelClass}>İndirim %</span>
                          <input type="number" min="0" max="100" step="0.01" value={item.discountRate} onChange={(e) => updateItem(index, 'discountRate', e.target.value)} className={inputClass} />
                        </label>
                        <label className="lg:col-span-1">
                          <span className={labelClass}>KDV %</span>
                          <input required type="number" min="0" max="100" step="0.01" value={item.taxRate} onChange={(e) => updateItem(index, 'taxRate', e.target.value)} className={inputClass} />
                        </label>
                        <div className="col-span-2 flex items-center justify-between border-t border-white/[0.06] pt-2 text-xs lg:col-span-2 lg:justify-end lg:border-0 lg:pt-0">
                          <span className="text-zinc-500 lg:hidden">KDV hariç tutar</span>
                          <span className="font-mono font-semibold text-zinc-200">{formatMoney(net, currency)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-none border border-white/[0.14] bg-white/[0.045] backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] p-4 sm:p-6">
              <h3 className="mb-4 text-sm font-bold tracking-tight text-[#f7f8f8]">Ödeme ve açıklama</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label>
                  <span className={labelClass}>Ödeme koşulu</span>
                  <input value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>Banka / ödeme bilgisi</span>
                  <input value={paymentDetails} onChange={(e) => setPaymentDetails(e.target.value)} placeholder="Banka adı ve IBAN" className={inputClass} />
                </label>
                <label className="sm:col-span-2">
                  <span className={labelClass}>Fatura notu</span>
                  <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="İsteğe bağlı açıklama veya sözleşme referansı" className={inputClass} />
                </label>
              </div>
            </section>

            {errorMessage && (
              <div role="alert" className="flex items-start gap-2 rounded-none border border-[#ef223a]/35 bg-[#ef223a]/10 p-3 text-sm text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ef223a]" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          <aside className="space-y-4 xl:sticky xl:top-5">
            <div className="rounded-none border border-white/[0.16] bg-white/[0.05] backdrop-blur-2xl shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.16)] p-5">
              <p className="text-[10px] font-mono uppercase tracking-[0.17em] text-[#8a8f98]">Canlı hesap özeti</p>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-3 text-[#8a8f98]">
                  <span>Ara toplam</span><span className="font-mono text-[#f7f8f8]">{formatMoney(totals.subtotal, currency)}</span>
                </div>
                <div className="flex justify-between gap-3 text-[#8a8f98]">
                  <span>İndirim</span><span className="font-mono text-[#f7f8f8]">−{formatMoney(totals.discount, currency)}</span>
                </div>
                <div className="flex justify-between gap-3 text-[#8a8f98]">
                  <span>KDV toplamı</span><span className="font-mono text-[#f7f8f8]">{formatMoney(totals.tax, currency)}</span>
                </div>
                <div className="border-t border-white/[0.12] pt-4">
                  <div className="text-xs text-[#8a8f98]">Genel toplam</div>
                  <div className="mt-1 text-2xl font-bold tracking-tight text-white">{formatMoney(totals.total, currency)}</div>
                </div>
              </div>
              <button
                type="submit"
                disabled={isSaving}
                className="btn-linear-primary mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-none px-4 py-3 text-sm font-semibold disabled:cursor-wait disabled:opacity-60"
              >
                <FileText className="h-4 w-4" />
                {isSaving ? 'Kaydediliyor…' : 'Faturayı kaydet ve önizle'}
              </button>
              <button type="button" onClick={onClose} className="mt-2 w-full rounded-none border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-[#c4cad4] transition hover:bg-white/[0.08] hover:text-white cursor-pointer">
                Vazgeç
              </button>
            </div>
            <div className="rounded-none border border-white/[0.12] bg-white/[0.04] backdrop-blur-xl p-4 text-xs leading-relaxed text-[#8a8f98]">
              Fatura düzenleme kaydı belge numarası, alıcı/satıcı bilgileri, teslim tarihi, kalemler, vergi ve ödeme notlarını saklar. Göndermeden önce bilgileri kontrol edin.
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
};
