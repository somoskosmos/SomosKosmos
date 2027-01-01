import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { Analytics } from '@/components/Analytics';
import { JsonLd } from '@/components/JsonLd';
import { SITE } from '@/lib/site';
import { organizationSchema, professionalServiceSchema, websiteSchema } from '@/lib/schema';

// Syne y Space Grotesk, guardadas en el repo (OFL: fonts/OFL.txt). Antes se bajaban de Google Fonts en cada build y, si
// Google respondía distinto, el build (y el deploy) se cortaba. Un archivo variable, con los mismos pesos de siempre.
const syne = localFont({
  src: [
    { path: './fonts/syne-latin-wght-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/syne-latin-wght-normal.woff2', weight: '700', style: 'normal' },
    { path: './fonts/syne-latin-wght-normal.woff2', weight: '800', style: 'normal' },
  ],
  variable: '--font-display',
  display: 'swap',
});

const spaceGrotesk = localFont({
  src: [
    { path: './fonts/space-grotesk-latin-wght-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/space-grotesk-latin-wght-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/space-grotesk-latin-wght-normal.woff2', weight: '700', style: 'normal' },
  ],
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
    default: 'Estudio de branding, diseño web y SEO — Somos Kosmos',
    template: '%s — Somos Kosmos',
  },
  description:
    'Somos Kosmos, estudio independiente de branding, diseño web y SEO. Convertimos ideas sueltas en marcas y webs que trabajan para tu negocio.',
  applicationName: 'Somos Kosmos',
  authors: [{ name: 'Somos Kosmos' }],
  creator: 'Somos Kosmos',
  publisher: 'Somos Kosmos',
  icons: {
    icon: [
      { url: '/branding/favicon.ico', sizes: 'any' },
      { url: '/branding/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/branding/icon-512.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: { url: '/branding/favicon.png', sizes: '180x180' },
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
        alt: 'Logo de Somos Kosmos: la palabra kosmos dibujada en píxeles.',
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
        <Analytics />
      </body>
    </html>
  );
}
