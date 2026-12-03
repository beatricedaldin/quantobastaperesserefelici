import { createServerClient } from '@supabase/ssr';
import { timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  if (!hasSiteAccess(request)) {
    return new NextResponse('Sito in allestimento: serve la password.', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Quanto basta", charset="UTF-8"', 'X-Robots-Tag': 'noindex' },
    });
  }
  if (request.nextUrl.pathname.startsWith('/admin')) return adminSession(request);
  return NextResponse.next();
}

// Protezione temporanea di tutto il sito: attiva solo se SITE_USER e SITE_PASSWORD sono impostate.
function hasSiteAccess(request: NextRequest) {
  const user = process.env.SITE_USER;
  const password = process.env.SITE_PASSWORD;
  if (!user || !password) return true;

  const header = request.headers.get('authorization') ?? '';
  if (!header.startsWith('Basic ')) return false;
  const given = Buffer.from(header.slice(6), 'base64');
  const expected = Buffer.from(`${user}:${password}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

// Rinnova il token Supabase nei cookie e manda al login chi non è autenticato.
// L'autorizzazione vera (is_admin) resta in requireAdmin() e nelle policy RLS.
async function adminSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (toSet, headers) => {
          for (const { name, value } of toSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of toSet) response.cookies.set(name, value, options);
          for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const isLogin = request.nextUrl.pathname.startsWith('/admin/login');

  if (!data?.claims && !isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = '/admin/login';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  // /api escluso: il cron di Vercel non manda la password del sito e ha già il suo CRON_SECRET.
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|robots.txt).*)'],
};
