import type { Metadata, Viewport } from 'next';
import { Syne, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { JsonLd } from '@/components/JsonLd';
import { SITE } from '@/lib/site';
import { organizationSchema, professionalServiceSchema, websiteSchema } from '@/lib/schema';

const syne = Syne({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-body',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#F7F6F3',
  colorScheme: 'light',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: 'Diseño web y SEO para pymes — Somos Kosmos',
    template: '%s — Somos Kosmos',
  },
  description:
    'Hacemos webs que traen clientes: diseño web en código, SEO técnico y GEO para aparecer en Google y en las IAs. Branding, redes y automatizaciones como extras.',
  applicationName: 'Somos Kosmos',
  authors: [{ name: 'Somos Kosmos' }],
  creator: 'Somos Kosmos',
  publisher: 'Somos Kosmos',
  icons: {
    icon: [
      { url: '/branding/favicon.ico', sizes: 'any' },
      { url: '/branding/favicon.png', type: 'image/png' },
    ],
    apple: '/branding/favicon.png',
  },
  manifest: '/manifest.json',
  openGraph: {
    type: 'website',
    siteName: 'Somos Kosmos',
    locale: 'es_AR',
    alternateLocale: ['en_US'],
    images: [
      {
        url: SITE.ogImage,
        width: 1200,
        height: 630,
        alt: 'Somos Kosmos — Diseño web y SEO para pymes.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: [SITE.ogImage],
  },
  robots: { index: true, follow: true },
  formatDetection: { email: false, telephone: false, address: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" translate="no" className={`${syne.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <head>
        <meta name="google" content="notranslate" />
        {/* Marca html.js (hay JS) y html.motion (hay JS y no se pidió reducir movimiento) antes de pintar.
            Sin JS la página se ve completa y quieta; las animaciones solo se activan con .motion. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(d){var c=d.documentElement.classList;c.add('js');try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)c.add('motion')}catch(e){}})(document)",
          }}
        />
        <JsonLd data={organizationSchema()} />
        <JsonLd data={professionalServiceSchema()} />
        <JsonLd data={websiteSchema()} />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
