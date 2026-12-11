import { ImageResponse } from 'next/og';
import { Monogram } from '@/components/og/monogram';
import { BRAND, SITE_NAME } from '@/lib/site';

export const alt = `${SITE_NAME}: creazioni dipinte a mano`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 64,
        padding: '0 96px',
        background: BRAND.crema,
        color: BRAND.inchiostro,
        borderBottom: `24px solid ${BRAND.giallo}`,
      }}
    >
      <Monogram side={260} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 76, fontWeight: 700, lineHeight: 1.02 }}>
          <span>Quanto basta</span>
          <span style={{ color: BRAND.rosa }}>per essere felici</span>
        </div>
        <div style={{ fontSize: 36, opacity: 0.8 }}>Creazioni su misura, dipinte a mano</div>
      </div>
    </div>,
    size,
  );
}
