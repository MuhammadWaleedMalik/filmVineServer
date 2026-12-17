import type { Metadata } from 'next';
import './site.css';

export const metadata: Metadata = {
  title: 'micronanofabsoft',
  icons: { icon: '/micronanofabsoft.png' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
