import { randomUUID } from 'node:crypto';
import { Router, Request, Response } from 'express';
import { readDb, writeDb } from '../db';

export const invoicesRouter = Router();

const roundMoney = (amount: number) => Math.round((amount + Number.EPSILON) * 100) / 100;
const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;
const isDate = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(`${value}T00:00:00`));

// GET all invoices
invoicesRouter.get('/', (_req: Request, res: Response) => {
  const db = readDb();
  res.json(db.invoices);
});

// POST create invoice
invoicesRouter.post('/', (req: Request, res: Response) => {
  const db = readDb();
  const body: Record<string, unknown> =
    typeof req.body === 'object' && req.body !== null ? req.body : {};
  const requiredTextFields = [
    'invoiceNumber',
    'sellerName',
    'sellerTaxNumber',
    'sellerTaxOffice',
    'sellerAddress',
    'clientName',
    'clientCompany',
    'clientTaxNo',
    'clientAddress',
  ];

  if (
    requiredTextFields.some((field) => !isNonEmptyString(body[field])) ||
    !isDate(body.issueDate) ||
    !isDate(body.dueDate) ||
    !Array.isArray(body.items) ||
    body.items.length === 0 ||
    body.items.length > 100 ||
    !['TRY', 'USD', 'EUR', 'GBP'].includes(String(body.currency))
  ) {
    res.status(400).json({ error: 'Fatura bilgileri eksik veya geçersiz.' });
    return;
  }

  const invoiceNumber = String(body.invoiceNumber).trim();
  if (db.invoices.some((invoice) => invoice.invoiceNumber === invoiceNumber)) {
    res.status(409).json({ error: 'Bu fatura numarası daha önce kullanılmış.' });
    return;
  }

  const items = [];
  for (const rawItem of body.items) {
    if (typeof rawItem !== 'object' || rawItem === null) {
      res.status(400).json({ error: 'Fatura kalemlerinden biri geçersiz.' });
      return;
    }

    const item = rawItem as Record<string, unknown>;
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);
    const taxRate = Number(item.taxRate);
    const discountRate = Number(item.discountRate ?? 0);

    if (
      !isNonEmptyString(item.description) ||
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      !Number.isFinite(unitPrice) ||
      unitPrice < 0 ||
      !Number.isFinite(taxRate) ||
      taxRate < 0 ||
      taxRate > 100 ||
      !Number.isFinite(discountRate) ||
      discountRate < 0 ||
      discountRate > 100
    ) {
      res.status(400).json({ error: 'Fatura kalemlerinden biri geçersiz.' });
      return;
    }

    const grossLineAmount = roundMoney(quantity * unitPrice);
    const netAmount = roundMoney(grossLineAmount * (1 - discountRate / 100));
    const taxAmount = roundMoney(netAmount * (taxRate / 100));
    items.push({
      description: item.description.trim(),
      quantity,
      unit: isNonEmptyString(item.unit) ? item.unit.trim() : 'Adet',
      unitPrice: roundMoney(unitPrice),
      taxRate,
      discountRate,
      taxAmount,
      total: grossLineAmount,
    });
  }

  const subtotal = roundMoney(items.reduce((sum, item) => sum + item.total, 0));
  const discountAmount = roundMoney(
    items.reduce((sum, item) => sum + item.total * (item.discountRate / 100), 0)
  );
  const taxableSubtotal = roundMoney(subtotal - discountAmount);
  const taxAmount = roundMoney(items.reduce((sum, item) => sum + item.taxAmount, 0));
  const weightedTaxRate = taxableSubtotal > 0 ? roundMoney((taxAmount / taxableSubtotal) * 100) : 0;
  const newInv = {
    id: `inv-${randomUUID()}`,
    invoiceNumber,
    projectCode: isNonEmptyString(body.projectCode) ? body.projectCode.trim() : undefined,
    sellerName: String(body.sellerName).trim(),
    sellerTaxNumber: String(body.sellerTaxNumber).trim(),
    sellerTaxOffice: String(body.sellerTaxOffice).trim(),
    sellerMersisNumber: isNonEmptyString(body.sellerMersisNumber)
      ? body.sellerMersisNumber.trim()
      : undefined,
    sellerAddress: String(body.sellerAddress).trim(),
    sellerEmail: typeof body.sellerEmail === 'string' ? body.sellerEmail.trim() : '',
    sellerPhone: typeof body.sellerPhone === 'string' ? body.sellerPhone.trim() : '',
    clientName: String(body.clientName).trim(),
    clientCompany: String(body.clientCompany).trim(),
    clientTaxNo: String(body.clientTaxNo).trim(),
    clientTaxOffice: typeof body.clientTaxOffice === 'string' ? body.clientTaxOffice.trim() : '',
    clientPhone: typeof body.clientPhone === 'string' ? body.clientPhone.trim() : '',
    clientAddress: String(body.clientAddress).trim(),
    clientEmail: typeof body.clientEmail === 'string' ? body.clientEmail.trim() : '',
    issueDate: body.issueDate,
    dueDate: body.dueDate,
    serviceDate: isDate(body.serviceDate) ? body.serviceDate : undefined,
    currency: body.currency,
    paymentTerms: typeof body.paymentTerms === 'string' ? body.paymentTerms.trim() : '',
    paymentDetails: typeof body.paymentDetails === 'string' ? body.paymentDetails.trim() : '',
    notes: typeof body.notes === 'string' ? body.notes.trim() : '',
    status: 'pending',
    items,
    subtotal,
    discountAmount,
    taxRate: weightedTaxRate,
    taxAmount,
    totalAmount: roundMoney(taxableSubtotal + taxAmount),
  };

  db.invoices.unshift(newInv);
  writeDb(db);
  res.status(201).json(newInv);
});

// PATCH update invoice / mark paid
invoicesRouter.patch('/:id', (req: Request, res: Response) => {
  const db = readDb();
  const idx = db.invoices.findIndex((inv) => inv.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Fatura bulunamadı' });
    return;
  }
  db.invoices[idx] = { ...db.invoices[idx], ...req.body };
  writeDb(db);
  res.json(db.invoices[idx]);
});

// DELETE invoice
invoicesRouter.delete('/:id', (req: Request, res: Response) => {
  const db = readDb();
  const idx = db.invoices.findIndex((inv) => inv.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Fatura bulunamadı' });
    return;
  }
  const deleted = db.invoices.splice(idx, 1);
  writeDb(db);
  res.json({ success: true, deleted: deleted[0] });
});
