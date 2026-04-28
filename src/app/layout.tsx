import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '@/components/ui/Toast';
import StorageInit from '@/components/StorageInit';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'StayEase — Find Your Perfect Stay',
  description:
    'Browse and book unique properties across Bangladesh and beyond. Beach houses, mountain retreats, city apartments and more.',
  keywords: ['vacation rental', 'Bangladesh', 'travel', 'accommodation'],
  openGraph: {
    title: 'StayEase — Find Your Perfect Stay',
    description: 'Browse and book unique properties across Bangladesh and beyond.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans bg-white text-dark antialiased">
        <ToastProvider>
          <StorageInit />
          <Navbar />
          <main className="min-h-screen">
            {children}
          </main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
