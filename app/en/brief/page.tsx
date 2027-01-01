import type { Metadata } from 'next';
import { KosmosPage, PageHero } from '@/components/page/KosmosPage';
import { Square } from '@/components/home/kosmos/HomeKosmos';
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
      <KosmosPage locale={LOCALE} path={PATH} contact={false}>
        <main>
          <PageHero
            label="Start a project"
            title="Tell us what you need."
            aside={<div className="kp-form"><BriefForm locale={LOCALE} idPrefix="brief" /></div>}
          >
            <p className="kc-lead" data-reveal="">
              Your name, your email and the plan you&apos;re interested in are enough. We&apos;ll write back with a link
                to book a 20-minute call.
            </p>
            <p className="kp-direct" data-reveal="">
              Rather write directly?{' '}
              <a href={`mailto:${SITE.email}`} data-event="email_click">{SITE.email}</a>
            </p>
          </PageHero>

          <section className="kc-block kp-first" aria-labelledby="traer-h">
            <p className="ks-label" data-reveal=""><Square />What helps to bring</p>
            <div className="kc-block-body">
              <h2 id="traer-h" className="kc-big" data-reveal="">It helps to start with these answers.</h2>
              <p className="kp-note" data-reveal="">
                It&apos;s optional. If you don&apos;t have the answers, we&apos;ll work them out together on the call.
                If you do, tap each question to answer it in the form and we&apos;ll go straight to scope.
              </p>
              <ol className="kp-list">
                {QUESTIONS.map((q, i) => (
                  <li key={q} data-reveal="">
                    {/* la primera lleva al selector del formulario; las demás se suman al mensaje (BriefForm) */}
                    <a href={i === 0 ? '#brief-plan' : '#brief-message'} data-ask={i === 0 ? undefined : q.split(' (')[0]}>
                      <span>0{i + 1}</span>
                      <span>{q}</span>
                      <span aria-hidden="true">↑</span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </section>
          <div className="kc-gap" aria-hidden="true" />
        </main>
      </KosmosPage>
    </>
  );
}
