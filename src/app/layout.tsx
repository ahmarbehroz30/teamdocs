import type { Metadata } from 'next';
import { Instrument_Sans, Source_Serif_4 } from 'next/font/google';
import { ToastProvider } from '@/components/ToastProvider';
import './globals.css';

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ui',
  display: 'swap',
});

const sourceSerif4 = Source_Serif_4({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-doc',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'TeamDocs',
  description: 'A calm, lightweight collaborative document editor with role-based sharing.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${instrumentSans.variable} ${sourceSerif4.variable}`}>
      <body className="min-h-screen bg-canvas text-ink font-sans antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
