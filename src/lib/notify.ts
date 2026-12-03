import 'server-only';
import { logError } from './log';

type Mail = { subject: string; text: string; replyTo?: string | null };

// Notifica opzionale via Resend: se le variabili non ci sono non fa nulla, e un errore di invio
// non deve mai far fallire la richiesta del cliente.
export async function notifyOwner(mail: Mail) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL_TO;
  const from = process.env.NOTIFY_EMAIL_FROM;
  if (!key || !to || !from) return;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: to.split(',').map((s) => s.trim()),
        subject: mail.subject,
        text: mail.text,
        ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
      }),
    });
    if (!res.ok) {
      await logError({ source: 'email', error: new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 500)}`) });
    }
  } catch (err) {
    await logError({ source: 'email', error: err });
  }
}
