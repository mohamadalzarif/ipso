import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AUC Global Partnerships Map',
  description: 'Study abroad and global partnership mapping dashboard MVP for AUC.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
