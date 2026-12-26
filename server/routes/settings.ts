import { Router, Request, Response } from 'express';
import { readDb, writeDb } from '../db';
import { INITIAL_SYSTEM_SETTINGS } from '../../src/data/initialData';
import { sendEmail, sendSms } from '../services/notifications';

export const settingsRouter = Router();

settingsRouter.get('/public', (_req: Request, res: Response) => {
  const settings = readDb().settings;
  const publicKeys = [
    'companyName',
    'legalEntityName',
    'taxNumber',
    'taxOffice',
    'mersisNumber',
    'supportEmail',
    'contactEmail',
    'phone',
    'contactPhone',
    'whatsappNumber',
    'address',
    'establishedYear',
    'maintenanceMode',
    'maintenanceMessage',
    'siteMetaTitleTr',
    'siteMetaTitleEn',
    'siteMetaDescriptionTr',
    'siteMetaDescriptionEn',
    'ogImageUrl',
    'privacyPolicyContent',
    'termsOfServiceContent',
    'kvkkTextContent',
    'legalLastUpdated',
    'requireNdaBeforeDiscovery',
    'ipTransferClauseEnabled',
    'allowClientInvoiceDownload',
  ] as const;

  res.setHeader('Cache-Control', 'no-store');
  res.json(
    Object.fromEntries(
      publicKeys
        .filter((key) => key in settings)
        .map((key) => [key, settings[key]])
    )
  );
});

// GET settings
settingsRouter.get('/', (_req: Request, res: Response) => {
  const db = readDb();
  res.json(db.settings);
});

// PUT update settings
settingsRouter.put('/', (req: Request, res: Response) => {
  const db = readDb();
  db.settings = { ...db.settings, ...req.body };
  writeDb(db);
  res.json(db.settings);
});

// POST reset settings to factory defaults
settingsRouter.post('/reset', (_req: Request, res: Response) => {
  const db = readDb();
  db.settings = INITIAL_SYSTEM_SETTINGS;
  writeDb(db);
  res.json(db.settings);
});

// POST test SMTP email connection & delivery
settingsRouter.post('/test-email', async (req: Request, res: Response) => {
  const db = readDb();
  const body = typeof req.body === 'object' && req.body !== null ? req.body : {};
  const to = typeof body.to === 'string' && body.to.trim() ? body.to.trim() : db.settings.supportEmail;
  if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    res.status(400).json({ ok: false, error: 'Geçerli bir test e-posta adresi girin.' });
    return;
  }

  const effectiveSettings = {
    ...db.settings,
    ...(typeof body.settings === 'object' && body.settings !== null ? body.settings : {}),
  };

  const result = await sendEmail(
    effectiveSettings,
    to,
    `[${effectiveSettings.companyName || 'Lodonsoft'}] SMTP Test E-postası`,
    `Merhaba,\n\nBu e-posta Lodonsoft Yönetim Paneli SMTP bağlantı testi için gönderilmiştir.\nTarih: ${new Date().toLocaleString('tr-TR')}\n\nHer şey doğru yapılandırıldı.`
  );

  res.status(result.ok ? 200 : 400).json(result);
});

// POST test SMS provider connection & delivery
settingsRouter.post('/test-sms', async (req: Request, res: Response) => {
  const db = readDb();
  const body = typeof req.body === 'object' && req.body !== null ? req.body : {};
  const to = typeof body.to === 'string' && body.to.trim() ? body.to.trim() : db.settings.phone;
  if (!to || to.replace(/\D/g, '').length < 10) {
    res.status(400).json({ ok: false, error: 'Geçerli bir test telefon numarası girin.' });
    return;
  }

  const effectiveSettings = {
    ...db.settings,
    ...(typeof body.settings === 'object' && body.settings !== null ? body.settings : {}),
  };

  const result = await sendSms(
    effectiveSettings,
    to,
    `${effectiveSettings.companyName || 'Lodonsoft'} SMS entegrasyon testi başarılı. (${new Date().toLocaleTimeString('tr-TR')})`
  );

  res.status(result.ok ? 200 : 400).json(result);
});
