export const REQUEST_STATUSES = [
  'nuova',
  'in_attesa_info',
  'accettata',
  'in_lavorazione',
  'pronta',
  'consegnata',
  'annullata',
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const PAYMENT_STATUSES = ['da_pagare', 'acconto', 'pagato'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_METHODS = ['contanti', 'bonifico', 'paypal'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const REQUEST_SOURCES = ['sito', 'instagram', 'whatsapp', 'mercatino', 'passaparola', 'altro'] as const;
export type RequestSource = (typeof REQUEST_SOURCES)[number];

export const CONTACT_PREFS = ['whatsapp', 'email', 'instagram', 'telefono'] as const;
export type ContactPref = (typeof CONTACT_PREFS)[number];

export const DELIVERY_METHODS = ['da_definire', 'ritiro', 'spedizione', 'mercatino'] as const;
export type DeliveryMethod = (typeof DELIVERY_METHODS)[number];

export const QUESTION_KINDS = ['text', 'textarea', 'number', 'select', 'multiselect', 'date', 'boolean'] as const;
export type QuestionKind = (typeof QUESTION_KINDS)[number];

export const STATUS_LABEL: Record<RequestStatus, string> = {
  nuova: 'Nuova',
  in_attesa_info: 'In attesa di info',
  accettata: 'Accettata',
  in_lavorazione: 'In lavorazione',
  pronta: 'Pronta',
  consegnata: 'Consegnata',
  annullata: 'Annullata',
};

export const STATUS_COLOR: Record<RequestStatus, string> = {
  nuova: 'bg-rosa text-white',
  in_attesa_info: 'bg-giallo text-inchiostro',
  accettata: 'bg-menta text-inchiostro',
  in_lavorazione: 'bg-viola text-white',
  pronta: 'bg-arancio text-white',
  consegnata: 'bg-inchiostro/10 text-inchiostro',
  annullata: 'bg-inchiostro/5 text-inchiostro/70 line-through',
};

export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  da_pagare: 'Da pagare',
  acconto: 'Acconto versato',
  pagato: 'Pagato',
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  contanti: 'In contanti alla consegna',
  bonifico: 'Bonifico',
  paypal: 'PayPal',
};

export const SOURCE_LABEL: Record<RequestSource, string> = {
  sito: 'Sito',
  instagram: 'Instagram',
  whatsapp: 'WhatsApp',
  mercatino: 'Mercatino',
  passaparola: 'Passaparola',
  altro: 'Altro',
};

export const CONTACT_LABEL: Record<ContactPref, string> = {
  whatsapp: 'WhatsApp',
  email: 'Email',
  instagram: 'Instagram',
  telefono: 'Telefono',
};

export const DELIVERY_LABEL: Record<DeliveryMethod, string> = {
  da_definire: 'Da definire',
  ritiro: 'Ritiro a mano',
  spedizione: 'Spedizione',
  mercatino: 'Al mercatino',
};

export const QUESTION_KIND_LABEL: Record<QuestionKind, string> = {
  text: 'Testo breve',
  textarea: 'Testo lungo',
  number: 'Numero',
  select: 'Scelta singola',
  multiselect: 'Scelta multipla',
  date: 'Data',
  boolean: 'Sì / No',
};

export const OCCASIONS = [
  'Compleanno',
  'Natale',
  'Matrimonio',
  'Nascita / battesimo',
  'Anniversario',
  'Festa della mamma / del papà',
  'Laurea',
  'Pensione',
  'Senza motivo 💛',
  'Altro',
] as const;

export type Settings = {
  accepting_requests: boolean;
  closed_message: string;
  whatsapp_number: string | null;
  instagram_handle: string | null;
  contact_email: string | null;
  about_title: string;
  about_text: string;
  photo_retention_days: number;
  // Assenti finché non è applicata la migrazione 20261207000001_titolare.
  owner_name?: string | null;
  owner_tax_id?: string | null;
  owner_city?: string | null;
  // Assenti finché non è applicata la migrazione 20261211000000_sedi.
  owner_legal_address?: string | null;
  /** null: coincide con la sede legale. */
  owner_operating_address?: string | null;
  /** Aspetto del pannello; va letto con normalizeAppearance(). */
  admin_theme?: unknown;
};

export type ProductQuestion = {
  id: string;
  product_type_id: string;
  label: string;
  help: string;
  kind: QuestionKind;
  options: string[];
  required: boolean;
  sort: number;
};

export type ProductType = {
  id: string;
  slug: string;
  name: string;
  emoji: string;
  description: string;
  price_from: number | null;
  lead_time_days: number | null;
  max_photos: number;
  photo_hint: string;
  active: boolean;
  sort: number;
};

export type ProductWithQuestions = ProductType & { product_questions: ProductQuestion[] };

export type EventItem = {
  id: string;
  title: string;
  description: string;
  location_name: string;
  address: string;
  city: string;
  starts_at: string;
  ends_at: string | null;
  link: string | null;
  live_portraits: boolean;
  published: boolean;
};

export type Answer = { label: string; value: string };
export type HistoryEntry = { at: string; by: 'admin' | 'cliente'; text: string };

export type RequestRow = {
  id: string;
  code: string;
  created_at: string;
  updated_at: string;
  product_type_id: string | null;
  product_name: string;
  quantity: number;
  status: RequestStatus;
  source: RequestSource;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  customer_instagram: string | null;
  contact_pref: ContactPref;
  city: string | null;
  occasion: string | null;
  due_date: string | null;
  answers: Answer[];
  customer_notes: string | null;
  admin_notes: string | null;
  price: number | null;
  deposit: number;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod | null;
  delivery: DeliveryMethod;
  shipping_address: string | null;
  privacy_consent: boolean;
  publish_consent: boolean;
  accepted_at: string | null;
  delivered_at: string | null;
  photos_deleted_at: string | null;
  anonymized_at: string | null;
  recap_token: string | null;
  recap_expires_at: string | null;
  customer_confirmed_at: string | null;
  history: HistoryEntry[];
};
