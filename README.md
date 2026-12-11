# Quanto basta per essere felici

Sito e pannello di gestione per creazioni dipinte a mano: presentazione, eventi e mercatini, richieste guidate con
foto, gestione ordini e pagamenti, statistiche, registro errori.

Next.js 16 (App Router, Cache Components) + Supabase (Postgres, Auth, Storage).

## Struttura

| Percorso | Cosa |
| --- | --- |
| `src/app/(sito)` | Sito pubblico: home, `/eventi`, `/richiesta`, `/richiesta/[slug]`, `/privacy`, `/condizioni` |
| `src/app/admin` | Pannello (login con Supabase Auth, solo utenti nella tabella `admins`) |
| `src/app/api/cron` | Job giornaliero: cancella foto scadute, pulisce il registro errori, tiene sveglio Supabase |
| `src/instrumentation.ts` | Manda gli errori lato server nel registro (`error_logs`) |
| `supabase/migrations` | Schema del database, da eseguire in ordine |

I dati pubblici (impostazioni, creazioni, eventi) sono in cache (`'use cache'` + `cacheTag`) e vengono invalidati
dalle azioni del pannello con `updateTag`. Le pagine admin leggono la sessione dentro `<Suspense>`.

## Pannello

I componenti riutilizzabili stanno in `src/admin-kit` (vedi il suo README). L'aspetto si cambia da **Impostazioni → Aspetto**;
temi e caratteri disponibili sono in `src/components/admin/appearance.ts`. In sviluppo `/anteprima-admin` mostra il
pannello con dati finti.

**Agenda** mostra consegne aperte ed eventi per settimana e scarica un file `.ics` da aprire nel calendario del telefono
(il file è una copia del momento: per aggiornarlo si scarica di nuovo, gli eventi già importati vengono aggiornati).
**Conti** conta ogni ordine nel mese in cui è stato accettato, perché non esiste una data di pagamento.

**Impostazioni → Pagamenti**: contanti (solo se la creazione non viene spedita), bonifico e PayPal.me si accendono e
spengono singolarmente; il cliente sceglie il metodo quando conferma il riepilogo e da quel link ritrova i dati per pagare.
L'IBAN sta nella tabella `payment_settings`, leggibile solo dagli admin (non in `settings`, che è pubblica).

**Impostazioni → Sistema → Backup**: il backup completo (JSON) contiene richieste, creazioni, eventi e impostazioni, foto escluse.
Il ripristino aggiunge solo ciò che manca e non sovrascrive niente; le creazioni già presenti con lo stesso `slug` vengono
riusate. Il database di destinazione deve avere tutte le migrazioni. Il backup settimanale automatico è `backup.yml` (sotto).

## Configurazione Supabase

1. **SQL Editor**: eseguire in ordine i file in `supabase/migrations/`.
2. **Authentication → Sign In / Providers**: disattivare "Allow new users to sign up".
3. **Authentication → Users → Add user**: creare gli account (spuntare "Auto confirm"), poi abilitarli al pannello:
   ```sql
   insert into admins (user_id)
   select id from auth.users where email in ('lei@example.com', 'tu@example.com');
   ```
4. **Project Settings → API Keys**: copiare in `.env.local` l'URL del progetto, la publishable key
   (`NEXT_PUBLIC_SUPABASE_ANON_KEY`) e la secret key (`SUPABASE_SERVICE_ROLE_KEY`). Vedi `.env.example`.

## Sviluppo

```bash
npm install
npm run dev
```

La build legge le creazioni dal database (`generateStaticParams`), quindi serve un Supabase raggiungibile con lo
schema già applicato.

## Deploy (Vercel)

- Variabili d'ambiente: le stesse di `.env.local`, con `NEXT_PUBLIC_SITE_URL` impostato al dominio vero.
- `CRON_SECRET`: Vercel lo usa da solo per chiamare `/api/cron` ogni notte (vedi `vercel.json`).
- Notifiche email (facoltative): `RESEND_API_KEY`, `NOTIFY_EMAIL_TO`, `NOTIFY_EMAIL_FROM`.
- Statistiche: attivare **Analytics** nel progetto Vercel. Il componente (`src/components/analytics.tsx`) esclude
  pannello e `/riepilogo`, il cui URL contiene il token segreto.
- `NEXT_PUBLIC_SITE_URL` serve anche a sitemap, `robots.txt` e anteprime Open Graph: va impostato prima della build.

## GitHub Actions

| Workflow | Quando | Secret |
| --- | --- | --- |
| `backup.yml` | lunedì, `pg_dump` dello schema `public` come artifact (90 giorni) | `SUPABASE_DB_URL` |
| `keepalive.yml` | ogni 3 giorni, ping di riserva contro la sospensione del piano gratuito | `SUPABASE_URL`, `SUPABASE_ANON_KEY` |

## Privacy

Le foto dei clienti stanno nel bucket privato `request-photos`, visibili solo agli admin tramite URL firmati di un'ora,
e vengono cancellate `photo_retention_days` giorni dopo la consegna (Impostazioni).

`/privacy` e `/condizioni` (condizioni di vendita) leggono nome, codice fiscale o P.IVA e sedi da **Impostazioni → Dati
legali**; gli stessi dati compaiono nel footer, dove la P.IVA è obbligatoria (art. 35 DPR 633/72). Il riepilogo che il
cliente conferma rimanda alle condizioni e avvisa che, essendo su misura, le creazioni sono escluse dal recesso.
