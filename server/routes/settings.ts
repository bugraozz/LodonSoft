import { Router, Request, Response } from 'express';
import { readDb, writeDb } from '../db';
import { INITIAL_SYSTEM_SETTINGS } from '../../src/data/initialData';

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
