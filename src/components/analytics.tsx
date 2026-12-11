'use client';

import { Analytics, type BeforeSend } from '@vercel/analytics/next';

// Pannello e anteprima non sono visite di clienti; /riepilogo ha nell'URL un token segreto che non deve uscire.
const EXCLUDED = /^\/(admin|anteprima-admin|riepilogo)(\/|$)/;

const beforeSend: BeforeSend = (event) => (EXCLUDED.test(new URL(event.url).pathname) ? null : event);

export function SiteAnalytics() {
  return <Analytics beforeSend={beforeSend} />;
}
