import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: {
    default: 'CurieV2 - Healthcare Management Platform',
    template: '%s | CurieV2',
  },
  description: 'A comprehensive healthcare management platform for doctors, patients, and administrators. Streamline patient care, track health metrics, and manage healthcare protocols efficiently.',
  keywords: ['healthcare', 'medical', 'patient management', 'doctor', 'health metrics', 'telemedicine'],
  authors: [{ name: 'CurieV2 Team' }],
  creator: 'CurieV2',
  publisher: 'CurieV2',
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/logo.svg',
  },
  manifest: '/manifest.json',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://curiev2.com',
    siteName: 'CurieV2',
    title: 'CurieV2 - Healthcare Management Platform',
    description: 'A comprehensive healthcare management platform for doctors, patients, and administrators.',
    images: [
      {
        url: '/logo.svg',
        width: 1200,
        height: 630,
        alt: 'CurieV2 Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CurieV2 - Healthcare Management Platform',
    description: 'A comprehensive healthcare management platform for doctors, patients, and administrators.',
    images: ['/logo.svg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <head />
      <body className="min-h-screen bg-gray-50 font-sans antialiased">
        {/* Providers wrapper placeholder */}
        {/* TODO: Add providers like SessionProvider, ThemeProvider, etc. */}
        <div id="root">
          {children}
        </div>
      </body>
    </html>
  );
}