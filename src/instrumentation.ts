import type { Instrumentation } from 'next';
import { logError } from './lib/log';

export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  const digest =
    typeof err === 'object' && err !== null && 'digest' in err ? String((err as { digest: unknown }).digest) : null;
  // redirect() e notFound() passano come errori con digest NEXT_*: sono flusso normale, non bug.
  if (digest?.startsWith('NEXT_')) return;

  const ua = request.headers['user-agent'];
  await logError({
    source: context.routeType,
    error: err,
    path: request.path,
    digest,
    // Niente altri header: conterrebbero i cookie di sessione.
    context: {
      method: request.method,
      route: context.routePath,
      renderSource: context.renderSource,
      userAgent: Array.isArray(ua) ? ua[0] : ua,
    },
  });
};
