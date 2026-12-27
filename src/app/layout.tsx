import type { Metadata } from 'next';
import { IBM_Plex_Sans_Thai, Mitr } from 'next/font/google';
import Script from 'next/script';
import { AppProviders } from '@/lib/providers';
import { getThemeInitScript } from '@/lib/theme';
import './globals.css';

const mitr = Mitr({
  variable: '--font-mitr',
  subsets: ['latin', 'thai'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  variable: '--font-ibm-plex-thai',
  subsets: ['latin', 'thai'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'SOPet',
    template: '%s | SOPet',
  },
  description: 'พอร์ทัลผู้ดูแลและผู้ขาย SOPet',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${mitr.variable} ${ibmPlexSansThai.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <Script id="theme-init" strategy="beforeInteractive">
          {getThemeInitScript()}
        </Script>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
