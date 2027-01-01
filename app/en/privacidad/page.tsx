import type { Metadata } from 'next';
import { KosmosPage, PageHero } from '@/components/page/KosmosPage';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbSchema } from '@/lib/schema';
import { pathFor } from '@/lib/urls';
import { SITE } from '@/lib/site';

const LOCALE = 'en' as const;

export const metadata: Metadata = {
  title: 'Privacy policy',
  description:
    'What data we receive when you send the brief form, book a call or email us, where it is stored, what we use it for and how to ask us to delete it.',
  alternates: { canonical: pathFor(LOCALE, ['privacidad']) },
};

function Mail() {
  return (
    <a href={`mailto:${SITE.email}`}>
      {SITE.email}
    </a>
  );
}

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Somos Kosmos', path: pathFor('en', []) },
          { name: 'Privacy', path: pathFor('en', ['privacidad']) },
        ])}
      />
      <KosmosPage locale={LOCALE} path={['privacidad']}>
        <main>
        <PageHero label="Policy" title="Privacy." />
        <section className="kp-text">
          <h2>1. Who is responsible.</h2>
          <p>
            Somos Kosmos. For any question about your data, email us at <Mail />.
          </p>

          <h2>2. What data we receive.</h2>
          <p>We only receive your contact details if you send them through one of these channels:</p>
          <ul>
            <li>
              <strong>Brief form</strong> (at <a href="/en/brief/">/en/brief/</a>). Your name, your email, the plan
              you chose and, if you fill it in, what you write under &quot;Tell us a bit&quot;. We also store the
              language, the page you sent it from, the first page you opened, the site you came from and, if it was a
              campaign, the <code>utm</code> parameters in the link.
            </li>
            <li>
              <strong>Calendly call.</strong> If you book a call, you do it on Calendly, an external service with its
              own privacy policy. We receive the details you enter there (name, email and whatever you write when
              booking) and the time you chose.
            </li>
            <li>
              <strong>Email.</strong> If you write to <Mail />, we receive your email address and whatever you include
              in the message. If the form can&apos;t be sent, your email app opens with the brief ready to send us: in
              that case it reaches us as an email.
            </li>
          </ul>

          <h2>3. Where it is processed and stored.</h2>
          <p>
            We use external web hosting and enquiry management services to receive and store your data.
          </p>

          <h2>4. Analytics and cookies.</h2>
          <p>
            We measure visits with PostHog, an external service with servers in the European Union: which pages are
            opened, which site visitors come from, which buttons they use and what type of device they are on. It
            doesn&apos;t use cookies or store anything on your device. To count visits, it calculates an anonymous
            identifier from technical connection data, such as the IP address and browser, which changes every day. We
            don&apos;t send it your name, your email or what you write in the form. Fonts are served from the site itself.
          </p>

          <h2>5. What we use it for.</h2>
          <p>
            To reply to your enquiry. If we go ahead, also to hold the call, prepare the proposal and work on the
            project. We don&apos;t sell or share your data.
          </p>

          <h2>6. View, correct or delete your data.</h2>
          <p>
            Ask us by email at <Mail /> and we&apos;ll do it.
          </p>
        </section>
        <div className="kc-gap" aria-hidden="true" />
        </main>
      </KosmosPage>
    </>
  );
}
