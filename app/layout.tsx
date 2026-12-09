import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: '寿司仕込めるくん | 今日の段取りを、ひとつに。',
  description: '寿司店の献立・在庫・発注と、みんなの仕込みをつなぐ運営ノート。',
  icons: { icon: '/favicon.svg' },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ja"><body>{children}</body></html>;
}
