import { BRAND } from '@/lib/site';

/** Monogramma "QB" per icone e immagini di anteprima (JSX per next/og: solo stili inline e flexbox). */
export function Monogram({ side, rounded = true }: { side: number; rounded?: boolean }) {
  return (
    <div
      style={{
        width: side,
        height: side,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: BRAND.rosa,
        borderRadius: rounded ? side * 0.22 : 0,
        color: BRAND.crema,
        fontSize: side * 0.56,
        fontWeight: 700,
        letterSpacing: -side * 0.03,
      }}
    >
      QB
    </div>
  );
}
