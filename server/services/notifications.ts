import net from 'node:net';
import tls from 'node:tls';
import type { SystemSettings } from '../../src/types';

export interface NotificationResult {
  ok: boolean;
  provider: string;
  detail: string;
}

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    return `9${digits}`;
  }
  if (digits.length === 10 && digits.startsWith('5')) {
    return `90${digits}`;
  }
  return digits;
}

function renderTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_match, key: string) => {
    return vars[key] ?? '';
  });
}

function encodeMimeHeader(value: string): string {
  return `=?UTF-8?B?${Buffer.from(value, 'utf8').toString('base64')}?=`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Lightweight zero-dependency SMTP client supporting implicit TLS (465),
 * STARTTLS (587), and AUTH LOGIN with UTF-8 Base64 encoding.
 */
async function sendSmtpMail(params: {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
  fromName: string;
  fromEmail: string;
  to: string;
  subject: string;
  text: string;
}): Promise<NotificationResult> {
  const { host, port, secure, user, password, fromName, fromEmail, to, subject, text } = params;

  if (!host || !port || !user || !password) {
    return {
      ok: false,
      provider: 'smtp',
      detail: 'SMTP ayarları eksik (sunucu, port, kullanıcı adı veya parola tanımlı değil).',
    };
  }

  return new Promise<NotificationResult>((resolve) => {
    let socket: net.Socket | tls.TLSSocket = secure
      ? tls.connect({ host, port, servername: host, rejectUnauthorized: true })
      : net.connect({ host, port });

    let settled = false;
    let buffer = '';
    let waitingResolve: ((resp: { code: number; lines: string[] }) => void) | null = null;
    let waitingReject: ((err: Error) => void) | null = null;

    const finish = (result: NotificationResult) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(result);
    };

    const attachListeners = (sock: net.Socket | tls.TLSSocket) => {
      sock.setTimeout(15_000);
      sock.on('timeout', () => {
        const err = new Error('SMTP sunucusu zaman aşımına uğradı.');
        waitingReject?.(err);
        finish({ ok: false, provider: 'smtp', detail: err.message });
      });
      sock.on('error', (err) => {
        waitingReject?.(err);
        finish({ ok: false, provider: 'smtp', detail: `SMTP bağlantı hatası: ${err.message}` });
      });
      sock.on('data', (chunk) => {
        buffer += chunk.toString('utf8');
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';
        const collected: string[] = [];
        for (const line of lines) {
          if (!line) continue;
          collected.push(line);
          if (/^\d{3} /.test(line)) {
            const code = Number(line.slice(0, 3));
            const cb = waitingResolve;
            waitingResolve = null;
            waitingReject = null;
            cb?.({ code, lines: collected });
          }
        }
      });
    };

    const readResponse = () =>
      new Promise<{ code: number; lines: string[] }>((res, rej) => {
        waitingResolve = res;
        waitingReject = rej;
      });

    const sendCommand = async (cmd: string, expectedCodes: number[]) => {
      const respPromise = readResponse();
      socket.write(`${cmd}\r\n`);
      const resp = await respPromise;
      if (!expectedCodes.includes(resp.code)) {
        throw new Error(`SMTP yanıt hatası (${resp.code}): ${resp.lines.join(' ')}`);
      }
      return resp;
    };

    attachListeners(socket);

    (async () => {
      try {
        const greeting = await readResponse();
        if (greeting.code !== 220) {
          throw new Error(`SMTP karşılama hatası (${greeting.code})`);
        }

        const ehloHost = host.replace(/[^a-zA-Z0-9.-]/g, '') || 'lodonsoft.com';
        const ehlo = await sendCommand(`EHLO ${ehloHost}`, [250]);

        if (!secure && ehlo.lines.some((line) => /STARTTLS/i.test(line))) {
          await sendCommand('STARTTLS', [220]);
          socket.removeAllListeners();
          socket = tls.connect({
            socket,
            servername: host,
            rejectUnauthorized: true,
          });
          buffer = '';
          attachListeners(socket);
          await sendCommand(`EHLO ${ehloHost}`, [250]);
        }

        await sendCommand('AUTH LOGIN', [334]);
        await sendCommand(Buffer.from(user, 'utf8').toString('base64'), [334]);
        await sendCommand(Buffer.from(password, 'utf8').toString('base64'), [235]);

        await sendCommand(`MAIL FROM:<${fromEmail}>`, [250]);
        await sendCommand(`RCPT TO:<${to}>`, [250, 251]);
        await sendCommand('DATA', [354]);

        const bodyBase64 = Buffer.from(text, 'utf8').toString('base64');
        const mimeMessage = [
          `From: ${encodeMimeHeader(fromName || 'Lodonsoft')} <${fromEmail}>`,
          `To: <${to}>`,
          `Subject: ${encodeMimeHeader(subject)}`,
          `Date: ${new Date().toUTCString()}`,
          'MIME-Version: 1.0',
          'Content-Type: text/plain; charset="UTF-8"',
          'Content-Transfer-Encoding: base64',
          '',
          bodyBase64,
          '.',
        ].join('\r\n');

        await sendCommand(mimeMessage, [250]);
        await sendCommand('QUIT', [221, 250]).catch(() => {});

        finish({ ok: true, provider: 'smtp', detail: `E-posta başarıyla gönderildi (${to}).` });
      } catch (error) {
        finish({
          ok: false,
          provider: 'smtp',
          detail: error instanceof Error ? error.message : 'SMTP gönderimi başarısız oldu.',
        });
      }
    })();
  });
}

export async function sendEmail(
  settings: SystemSettings,
  to: string,
  subject: string,
  text: string
): Promise<NotificationResult> {
  const password = (settings.smtpPassword || process.env.SMTP_PASSWORD || '').trim();
  const port = Number(settings.smtpPort) || 587;
  const secure = typeof settings.smtpSecure === 'boolean' ? settings.smtpSecure : port === 465;

  return sendSmtpMail({
    host: (settings.smtpHost || '').trim(),
    port,
    secure,
    user: (settings.smtpUser || '').trim(),
    password,
    fromName: (settings.smtpSenderName || settings.companyName || 'Lodonsoft').trim(),
    fromEmail: (settings.smtpUser || settings.supportEmail || 'noreply@lodonsoft.com').trim(),
    to: to.trim(),
    subject,
    text,
  });
}

export async function sendSms(
  settings: SystemSettings,
  toPhone: string,
  message: string
): Promise<NotificationResult> {
  const provider = settings.smsProvider || 'netgsm';
  const apiUser = (settings.smsApiUser || '').trim();
  const apiKey = (settings.smsApiKey || process.env.SMS_API_KEY || '').trim();
  const sender = (settings.smsSenderId || 'LODONSOFT').trim();
  const normalizedPhone = normalizePhone(toPhone);

  if (!apiUser || !apiKey || !normalizedPhone) {
    return {
      ok: false,
      provider,
      detail: 'SMS ayarları veya hedef telefon numarası eksik.',
    };
  }

  try {
    if (provider === 'netgsm') {
      const params = new URLSearchParams({
        usercode: apiUser,
        password: apiKey,
        gsmno: normalizedPhone,
        message,
        msgheader: sender,
        dil: 'TR',
      });
      const resp = await fetch(`https://api.netgsm.com.tr/sms/send/get?${params.toString()}`, {
        method: 'GET',
        signal: AbortSignal.timeout(12_000),
      });
      const text = (await resp.text()).trim();
      const ok = resp.ok && (text.startsWith('00') || text.startsWith('01') || text.startsWith('02'));
      return {
        ok,
        provider: 'netgsm',
        detail: ok ? `Netgsm SMS gönderildi (${text}).` : `Netgsm hata yanıtı: ${text}`,
      };
    }

    if (provider === 'iletimerkezi') {
      const resp = await fetch('https://api.iletimerkezi.com/v1/send-sms/json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(12_000),
        body: JSON.stringify({
          request: {
            authentication: { key: apiUser, hash: apiKey },
            order: {
              sender,
              sendDateTime: [],
              iys: '1',
              iysList: 'BIREYSEL',
              message: {
                text: message,
                receipents: { number: [normalizedPhone] },
              },
            },
          },
        }),
      });
      const text = (await resp.text()).trim();
      return {
        ok: resp.ok,
        provider: 'iletimerkezi',
        detail: resp.ok ? 'İleti Merkezi SMS gönderildi.' : `İleti Merkezi hatası: ${text}`,
      };
    }

    if (provider === 'twilio') {
      const auth = Buffer.from(`${apiUser}:${apiKey}`).toString('base64');
      const body = new URLSearchParams({
        To: `+${normalizedPhone}`,
        From: sender,
        Body: message,
      });
      const resp = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(apiUser)}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: body.toString(),
          signal: AbortSignal.timeout(12_000),
        }
      );
      const text = (await resp.text()).trim();
      return {
        ok: resp.ok,
        provider: 'twilio',
        detail: resp.ok ? 'Twilio SMS gönderildi.' : `Twilio hatası: ${text}`,
      };
    }

    if (provider === 'mutlucell') {
      const xml = `<?xml version="1.0" encoding="UTF-8"?><smspack ka="${escapeXml(apiUser)}" pwd="${escapeXml(apiKey)}" org="${escapeXml(sender)}"><mesaj><metin>${escapeXml(message)}</metin><nums>${escapeXml(normalizedPhone)}</nums></mesaj></smspack>`;
      const resp = await fetch('https://smsgw.mutlucell.com/smsgw-ws/sndblkex', {
        method: 'POST',
        headers: { 'Content-Type': 'text/xml; charset=utf-8' },
        body: xml,
        signal: AbortSignal.timeout(12_000),
      });
      const text = (await resp.text()).trim();
      const ok = resp.ok && text.startsWith('$');
      return {
        ok,
        provider: 'mutlucell',
        detail: ok ? `Mutlucell SMS gönderildi (${text}).` : `Mutlucell hatası: ${text}`,
      };
    }

    // verimor
    const resp = await fetch('https://sms.verimor.com.tr/v2/send.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(12_000),
      body: JSON.stringify({
        username: apiUser,
        password: apiKey,
        source_addr: sender,
        datacoding: '1',
        messages: [{ msg: message, dest: normalizedPhone }],
      }),
    });
    const text = (await resp.text()).trim();
    return {
      ok: resp.ok,
      provider: 'verimor',
      detail: resp.ok ? `Verimor SMS gönderildi (${text}).` : `Verimor hatası: ${text}`,
    };
  } catch (error) {
    return {
      ok: false,
      provider,
      detail: error instanceof Error ? error.message : 'SMS gönderimi başarısız oldu.',
    };
  }
}

export async function dispatchAppointmentNotifications(
  settings: SystemSettings,
  appointment: {
    clientName: string;
    companyName?: string;
    email: string;
    phone: string;
    serviceName: string;
    date: string;
    timeSlot: string;
    trackingCode: string;
  }
): Promise<void> {
  const vars: Record<string, string> = {
    clientName: appointment.clientName,
    companyName: appointment.companyName || 'Bireysel',
    serviceName: appointment.serviceName,
    date: appointment.date,
    timeSlot: appointment.timeSlot,
    trackingCode: appointment.trackingCode,
    company: settings.companyName || 'Lodonsoft',
  };

  if (settings.emailEnabled && settings.emailNotifyNewAppointment) {
    const subject =
      renderTemplate(settings.emailAppointmentSubject || 'Randevu Talebiniz Alındı ({{trackingCode}})', vars) ||
      `Randevu Talebiniz Alındı (${appointment.trackingCode})`;
    const body =
      renderTemplate(
        settings.emailAppointmentTemplate ||
          `Merhaba {{clientName}},\n\n{{serviceName}} için {{date}} {{timeSlot}} tarihli randevu talebiniz alındı.\nTakip Kodu: {{trackingCode}}\n\nSaygılarımızla,\n{{company}}`,
        vars
      );
    const res = await sendEmail(settings, appointment.email, subject, body);
    if (!res.ok) console.warn('[Notify][Email][Appointment]', res.detail);
  }

  if (settings.emailEnabled && settings.notifyOnNewAppointment && settings.supportEmail) {
    const adminBody = `Yeni randevu talebi alındı:\n\nMüşteri: ${appointment.clientName} (${appointment.companyName || 'Bireysel'})\nE-posta: ${appointment.email}\nTelefon: ${appointment.phone}\nHizmet: ${appointment.serviceName}\nTarih/Saat: ${appointment.date} ${appointment.timeSlot}\nTakip Kodu: ${appointment.trackingCode}`;
    const res = await sendEmail(
      settings,
      settings.supportEmail,
      `[Lodonsoft] Yeni Randevu: ${appointment.clientName} (${appointment.trackingCode})`,
      adminBody
    );
    if (!res.ok) console.warn('[Notify][AdminEmail][Appointment]', res.detail);
  }

  if (settings.smsEnabled && settings.smsNotifyNewAppointment) {
    const smsText = renderTemplate(
      settings.smsAppointmentTemplate ||
        'Sayın {{clientName}}, {{date}} {{timeSlot}} tarihli randevu talebiniz alındı. Kod: {{trackingCode}}',
      vars
    );
    const res = await sendSms(settings, appointment.phone, smsText);
    if (!res.ok) console.warn('[Notify][SMS][Appointment]', res.detail);
  }
}

export async function dispatchQuoteNotifications(
  settings: SystemSettings,
  quote: {
    clientName: string;
    companyName?: string;
    email: string;
    phone: string;
    budgetRange: string;
    targetTimeline: string;
    trackingCode: string;
  }
): Promise<void> {
  const vars: Record<string, string> = {
    clientName: quote.clientName,
    companyName: quote.companyName || 'Bireysel',
    budgetRange: quote.budgetRange,
    targetTimeline: quote.targetTimeline,
    trackingCode: quote.trackingCode,
    company: settings.companyName || 'Lodonsoft',
  };

  if (settings.emailEnabled && settings.emailNotifyNewQuote) {
    const subject =
      renderTemplate(settings.emailQuoteSubject || 'Teklif Talebiniz Alındı ({{trackingCode}})', vars) ||
      `Teklif Talebiniz Alındı (${quote.trackingCode})`;
    const body = renderTemplate(
      settings.emailQuoteTemplate ||
        `Merhaba {{clientName}},\n\nProje teklif talebiniz ekibimize ulaştı.\nBütçe: {{budgetRange}}\nHedef Süre: {{targetTimeline}}\nTakip Kodu: {{trackingCode}}\n\nSaygılarımızla,\n{{company}}`,
      vars
    );
    const res = await sendEmail(settings, quote.email, subject, body);
    if (!res.ok) console.warn('[Notify][Email][Quote]', res.detail);
  }

  if (settings.emailEnabled && settings.notifyOnNewQuote && settings.supportEmail) {
    const adminBody = `Yeni teklif talebi alındı:\n\nMüşteri: ${quote.clientName} (${quote.companyName || 'Bireysel'})\nE-posta: ${quote.email}\nTelefon: ${quote.phone}\nBütçe: ${quote.budgetRange}\nHedef Süre: ${quote.targetTimeline}\nTakip Kodu: ${quote.trackingCode}`;
    const res = await sendEmail(
      settings,
      settings.supportEmail,
      `[Lodonsoft] Yeni Teklif Talebi: ${quote.clientName} (${quote.trackingCode})`,
      adminBody
    );
    if (!res.ok) console.warn('[Notify][AdminEmail][Quote]', res.detail);
  }

  if (settings.smsEnabled && settings.smsNotifyNewQuote) {
    const smsText = renderTemplate(
      settings.smsQuoteTemplate ||
        'Sayın {{clientName}}, proje teklif talebiniz alındı. Takip kodunuz: {{trackingCode}}',
      vars
    );
    const res = await sendSms(settings, quote.phone, smsText);
    if (!res.ok) console.warn('[Notify][SMS][Quote]', res.detail);
  }
}
