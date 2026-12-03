const TZ = 'Europe/Rome';

export function formatDate(iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = {}) {
  if (!iso) return '';
  // Le date "YYYY-MM-DD" (colonne date) vanno lette a mezzogiorno per non slittare di un giorno col fuso.
  const d = iso.length === 10 ? new Date(`${iso}T12:00:00`) : new Date(iso);
  return new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ, ...opts }).format(d);
}

export function formatDateTime(iso: string | null | undefined) {
  return formatDate(iso, { hour: '2-digit', minute: '2-digit' });
}

export function formatTime(iso: string | null | undefined) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('it-IT', { hour: '2-digit', minute: '2-digit', timeZone: TZ }).format(new Date(iso));
}

const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
export function formatEuro(n: number | null | undefined) {
  return n == null ? '—' : euro.format(n);
}

// Numero in formato wa.me: solo cifre, con prefisso internazionale (aggiunge 39 ai numeri italiani senza prefisso).
export function toWhatsAppNumber(raw: string | null | undefined) {
  if (!raw) return null;
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.length === 10 && digits.startsWith('3')) digits = `39${digits}`;
  return digits || null;
}

export function whatsAppLink(number: string | null | undefined, text?: string) {
  const n = toWhatsAppNumber(number);
  if (!n) return null;
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

// Converte un valore <input type="datetime-local"> (ora italiana) in ISO UTC.
export function romeLocalToIso(local: string) {
  const [date, time = '00:00'] = local.split('T');
  const guess = new Date(`${date}T${time}:00Z`);
  const offsetMin = romeOffsetMinutes(guess);
  return new Date(guess.getTime() - offsetMin * 60_000).toISOString();
}

// Inverso di romeLocalToIso, per precompilare gli input datetime-local.
export function isoToRomeLocal(iso: string | null | undefined) {
  if (!iso) return '';
  const d = new Date(iso);
  const shifted = new Date(d.getTime() + romeOffsetMinutes(d) * 60_000);
  return shifted.toISOString().slice(0, 16);
}

function romeOffsetMinutes(d: Date) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'shortOffset' })
    .formatToParts(d)
    .find((p) => p.type === 'timeZoneName')?.value; // es. "GMT+1"
  const m = parts?.match(/GMT([+-]\d+)(?::(\d+))?/);
  if (!m) return 0;
  const h = Number(m[1]);
  return h * 60 + Math.sign(h) * Number(m[2] ?? 0);
}

// Data di oggi "YYYY-MM-DD" in ora italiana (toISOString darebbe il giorno UTC, sbagliato tra mezzanotte e le 2).
export function romeToday(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function addDays(isoDate: string, days: number) {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
