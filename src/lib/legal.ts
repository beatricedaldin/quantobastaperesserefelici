import type { Settings } from './types';

/** owner_tax_id è già normalizzato al salvataggio: 11 cifre = partita IVA, altrimenti codice fiscale. */
export function taxIdLine(taxId: string | null | undefined) {
  if (!taxId) return null;
  return /^\d{11}$/.test(taxId) ? `P.IVA ${taxId}` : `C.F. ${taxId}`;
}

export function ownerSedi(s: Settings) {
  const legale = s.owner_legal_address ?? null;
  const operativa = s.owner_operating_address && s.owner_operating_address !== legale ? s.owner_operating_address : null;
  return { legale, operativa };
}
