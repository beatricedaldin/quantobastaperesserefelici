import { notFound } from 'next/navigation';

// Va chiamata in ogni pagina: la sola guardia nel layout lascerebbe i dati finti nella risposta.
export function previewOnly() {
  if (process.env.NODE_ENV === 'production') notFound();
}
