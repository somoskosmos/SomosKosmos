import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { BriefForm } from '@/components/BriefForm';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbSchema } from '@/lib/schema';
import { absoluteUrl, pathFor, hreflangFor } from '@/lib/urls';
import { SITE } from '@/lib/site';

const LOCALE = 'en' as const;
const PATH = ['brief'];
const CANONICAL = pathFor(LOCALE, PATH);

export const metadata: Metadata = {
  title: 'Start a project',
  description:
    "Send us your brief: name, email and what you need. We'll write back with a link to book a 20-minute call. Web design, branding, SEO and content.",
  alternates: {
    canonical: CANONICAL,
    languages: hreflangFor(PATH, true),
  },
  openGraph: {
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: 'Somos Kosmos' }],
    title: 'Start a project — Somos Kosmos',
    description: "Tell us what you need and we'll write back with a link to book a 20-minute call.",
    url: absoluteUrl(CANONICAL),
    locale: SITE.ogLocale.en,
    type: 'website',
  },
};

const QUESTIONS = [
  'What do you need? (brand, website, content, automation, or a mix)',
  'What business or project is it for? (industry, city and what already exists)',
  'When do you need it? (a fixed date, or flexible)',
  'Any references you like? (links or brand names)',
  'Rough budget range? (it helps us suggest the right scope)',
];

export default function BriefPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Somos Kosmos', path: pathFor('en', []) },
          { name: 'Start a project', path: CANONICAL },
        ])}
      />
      <Header locale={LOCALE} />
      <main>
        <section className="relative" data-hero>
          <div className="container grid gap-10 py-12 md:grid-cols-[1fr_1.1fr] md:items-start md:py-20">
            <div className="flex flex-col gap-6">
              <span className="eyebrow">Start a project</span>
              <h1 className="font-display text-5xl md:text-7xl leading-[0.95]">
                Tell us what you need.
              </h1>
              <p className="text-fg-muted text-lg md:text-xl max-w-xl">
                Your name, your email and the plan you&apos;re interested in are enough. We&apos;ll write back with a link
                to book a 20-minute call.
              </p>
              <p className="text-sm text-fg-muted">
                Rather write directly?{' '}
                <a href={`mailto:${SITE.email}`} className="link" data-event="email_click">{SITE.email}</a>
              </p>
            </div>
            <div className="rounded-2xl bg-accent p-6 md:p-10">
              <BriefForm locale={LOCALE} idPrefix="brief" />
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container grid gap-10 md:grid-cols-[1fr_1.4fr] md:items-start">
            <div>
              <span className="eyebrow block mb-3">What helps to bring</span>
              <h2 className="text-3xl md:text-5xl">It helps to start with these answers.</h2>
              <p className="text-fg-muted mt-4">
                It&apos;s optional. If you don&apos;t have the answers, we&apos;ll work them out together on the call.
                If you do, add them under &quot;Tell us a bit&quot; and we&apos;ll go straight to scope.
              </p>
            </div>
            <ol className="space-y-4">
              {QUESTIONS.map((q, i) => (
                <li key={q} className="flex items-start gap-4 border-t border-line pt-4">
                  <span className="font-body font-bold text-fg-muted text-sm tracking-widest">0{i + 1}</span>
                  <span className="text-lg leading-snug">{q}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

      </main>
      <Footer locale={LOCALE} />
    </>
  );
}
