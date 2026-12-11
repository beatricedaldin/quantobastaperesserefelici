import { ImageResponse } from 'next/og';
import { Monogram } from '@/components/og/monogram';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

// Angoli vivi: iOS applica da sé la propria maschera arrotondata.
export default function AppleIcon() {
  return new ImageResponse(<Monogram side={size.width} rounded={false} />, size);
}
