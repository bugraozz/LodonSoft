import { Router, Request, Response } from 'express';
import { readDb, writeDb } from '../db';
import { dispatchQuoteNotifications } from '../services/notifications';

export const quotesRouter = Router();

// GET all quote requests
quotesRouter.get('/', (_req: Request, res: Response) => {
  const db = readDb();
  res.json(db.quotes);
});

// POST create quote request
quotesRouter.post('/', (req: Request, res: Response) => {
  const db = readDb();
  const body: Record<string, unknown> =
    typeof req.body === 'object' && req.body !== null ? req.body : {};
  const hasString = (value: unknown) => typeof value === 'string' && value.trim().length > 0;
  const hasStringArray = (value: unknown) =>
    Array.isArray(value) && value.every((item) => typeof item === 'string');

  if (
    !hasString(body.clientName) ||
    !hasString(body.email) ||
    !hasString(body.phone) ||
    !hasString(body.budgetRange) ||
    !hasString(body.targetTimeline) ||
    !hasString(body.description) ||
    !hasStringArray(body.selectedServices) ||
    !hasStringArray(body.features)
  ) {
    res.status(400).json({ error: 'Teklif bilgileri eksik veya geçersiz.' });
    return;
  }

  const email = String(body.email).trim();
  const phone = String(body.phone).trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160 || phone.length > 40) {
    res.status(400).json({ error: 'Lütfen geçerli bir e-posta adresi ve telefon numarası girin.' });
    return;
  }

  const newQuote = {
    clientName: String(body.clientName).trim().slice(0, 120),
    companyName: typeof body.companyName === 'string' ? body.companyName.trim().slice(0, 120) : '',
    email,
    phone,
    selectedServices: body.selectedServices,
    budgetRange: String(body.budgetRange).trim().slice(0, 100),
    targetTimeline: String(body.targetTimeline).trim().slice(0, 100),
    features: body.features,
    description: String(body.description).trim().slice(0, 3000),
    id: 'q-' + Date.now(),
    trackingCode: 'LOD-Q-' + Math.floor(1000 + Math.random() * 9000),
    createdAt: new Date().toISOString(),
    status: 'pending',
  };
  db.quotes.unshift(newQuote);
  writeDb(db);
  void dispatchQuoteNotifications(db.settings, newQuote);
  res.status(201).json(newQuote);
});

// PATCH update quote status / proposal details
quotesRouter.patch('/:id', (req: Request, res: Response) => {
  const db = readDb();
  const idx = db.quotes.findIndex((q) => q.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Teklif bulunamadı' });
    return;
  }
  db.quotes[idx] = { ...db.quotes[idx], ...req.body };
  writeDb(db);
  res.json(db.quotes[idx]);
});

// DELETE quote
quotesRouter.delete('/:id', (req: Request, res: Response) => {
  const db = readDb();
  const idx = db.quotes.findIndex((q) => q.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Teklif bulunamadı' });
    return;
  }
  const deleted = db.quotes.splice(idx, 1);
  writeDb(db);
  res.json({ success: true, deleted: deleted[0] });
});
