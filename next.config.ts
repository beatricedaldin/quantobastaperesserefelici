import path from "node:path";
import type { NextConfig } from "next";

const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  // Solo frame-ancestors e form-action: una CSP completa richiederebbe un nonce per richiesta,
  // che renderebbe dinamiche tutte le pagine oggi prerenderizzate.
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; form-action 'self'; base-uri 'self'; object-src 'none'" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: {
      // Fino a 5 foto già compresse nel browser (~0,5 MB l'una) più i campi del modulo.
      // Su Vercel il limite fisso del body è comunque 4,5 MB.
      bodySizeLimit: "4mb",
    },
  },
  turbopack: {
    // Fissa la radice al progetto: in /Users/dinamo c'è un pnpm-workspace.yaml che altrimenti entra nel rilevamento.
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
