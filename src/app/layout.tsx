
import React from 'react';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Metadata, Viewport } from 'next';
import { SiteInitializer } from '@/components/providers/SiteInitializer';

export const metadata: Metadata = {
  title: {
    default: 'TechDaily Pulse | Güncel Teknoloji Haberleri',
    template: '%s | TechDaily Pulse'
  },
  description: 'Yapay zeka, donanım, yazılım ve oyun dünyasındaki en son gelişmeleri takip edin.',
  keywords: 'teknoloji haberleri, yapay zeka, donanım inceleme, yazılım dünyası',
};

export const viewport: Viewport = {
  themeColor: '#f97316',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased selection:bg-primary/20">
        <SiteInitializer>
          {children}
        </SiteInitializer>
        <Toaster />
      </body>
    </html>
  );
}
