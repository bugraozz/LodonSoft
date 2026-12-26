import { Router, Request, Response } from 'express';
import { readDb, writeDb } from '../db';
import { dispatchAppointmentNotifications } from '../services/notifications';

export const appointmentsRouter = Router();

// GET all appointments
appointmentsRouter.get('/', (_req: Request, res: Response) => {
  const db = readDb();
  res.json(db.appointments);
});

// POST create appointment
appointmentsRouter.post('/', (req: Request, res: Response) => {
  const db = readDb();
  const body: Record<string, unknown> =
    typeof req.body === 'object' && req.body !== null ? req.body : {};
  const requiredFields = [
    'clientName',
    'email',
    'phone',
    'serviceId',
    'serviceName',
    'date',
    'timeSlot',
  ];

  if (
    requiredFields.some(
      (field) => typeof body[field] !== 'string' || !(body[field] as string).trim()
    ) ||
    !['google_meet', 'zoom', 'office'].includes(String(body.meetingType))
  ) {
    res.status(400).json({ error: 'Randevu bilgileri eksik veya geçersiz.' });
    return;
  }

  const email = String(body.email).trim();
  const phone = String(body.phone).trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160 || phone.length > 40) {
    res.status(400).json({ error: 'Lütfen geçerli bir e-posta adresi ve telefon numarası girin.' });
    return;
  }

  const newApt = {
    clientName: String(body.clientName).trim().slice(0, 120),
    companyName: typeof body.companyName === 'string' ? body.companyName.trim().slice(0, 120) : '',
    email,
    phone,
    serviceId: String(body.serviceId).slice(0, 64),
    serviceName: String(body.serviceName).trim().slice(0, 160),
    date: String(body.date).slice(0, 32),
    timeSlot: String(body.timeSlot).slice(0, 32),
    meetingType: body.meetingType,
    notes: typeof body.notes === 'string' ? body.notes.trim().slice(0, 2000) : '',
    id: 'apt-' + Date.now(),
    trackingCode: 'LOD-APP-' + Math.floor(1000 + Math.random() * 9000),
    createdAt: new Date().toISOString(),
    status: 'pending',
  };
  db.appointments.unshift(newApt);
  writeDb(db);
  void dispatchAppointmentNotifications(db.settings, newApt);
  res.status(201).json(newApt);
});

// PATCH update appointment status or details
appointmentsRouter.patch('/:id', (req: Request, res: Response) => {
  const db = readDb();
  const idx = db.appointments.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Randevu bulunamadı' });
    return;
  }
  db.appointments[idx] = { ...db.appointments[idx], ...req.body };
  writeDb(db);
  res.json(db.appointments[idx]);
});

// DELETE appointment
appointmentsRouter.delete('/:id', (req: Request, res: Response) => {
  const db = readDb();
  const idx = db.appointments.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Randevu bulunamadı' });
    return;
  }
  const deleted = db.appointments.splice(idx, 1);
  writeDb(db);
  res.json({ success: true, deleted: deleted[0] });
});
