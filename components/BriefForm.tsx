'use client';

import './brief-form.css';
import { useEffect, useRef, useState } from 'react';
import { SITE, type Locale } from '@/lib/site';
import { getPlanOptions } from '@/content/plans';
import { track } from '@/lib/analytics';
import { getOrigin, originNote } from '@/lib/origin';

// Formulario de brief (home y /brief/). POST JSON a la función de Netlify kosmos-avisos
// (NEXT_PUBLIC_BRIEF_WEBHOOK_URL, se inyecta en el build). Si la variable no está o el POST falla,
// abre el cliente de correo con el brief prellenado (mailto:). Honeypot "company" contra bots.
// Los CTA de planes (<a data-plan="completo" href="#contacto">) preseleccionan el plan.
// /brief/?plan=completo también lo preselecciona.
// Las preguntas de /brief/ (<a data-ask="…" href="#brief-message">) se suman al mensaje para contestarlas ahí.

const WEBHOOK = process.env.NEXT_PUBLIC_BRIEF_WEBHOOK_URL || '';

const COPY = {
  es: {
    name: 'Nombre', email: 'Email', need: '¿Qué necesitás?', msg: 'Contanos un poco', optional: '(opcional)',
    msgPh: 'Qué hace tu negocio, si ya tenés web, para cuándo lo necesitás…',
    send: 'Enviar brief →', sending: 'Enviando…',
    after: 'Te escribimos por mail y te mandamos el link para una llamada de 20 minutos.',
    okTitle: '¡Listo! Recibimos tu brief.',
    okText: 'Te escribimos por mail. Si querés adelantarte, elegí un horario para la llamada de 20 minutos:',
    okCta: 'Agendar la llamada',
    mailTitle: 'Te abrimos tu correo con el brief listo.',
    mailText: 'Solo falta que lo envíes. ¿No se abrió? Escribinos a',
    subject: 'Brief desde somoskosmos.com',
    plan: 'Plan', message: 'Mensaje', from: 'Página',
    hp: 'No completar este campo',
  },
  en: {
    name: 'Name', email: 'Email', need: 'What do you need?', msg: 'Tell us a bit', optional: '(optional)',
    msgPh: 'What your business does, whether you already have a website, when you need it…',
    send: 'Send brief →', sending: 'Sending…',
    after: "We'll reply by email with a link to book a 20-minute call.",
    okTitle: 'Done! We got your brief.',
    okText: "We'll get back to you by email. If you'd like to jump ahead, pick a time for the 20-minute call:",
    okCta: 'Book the call',
    mailTitle: 'We opened your email app with the brief ready.',
    mailText: "You just need to hit send. Didn't open? Email us at",
    subject: 'Brief from somoskosmos.com',
    plan: 'Plan', message: 'Message', from: 'Page',
    hp: 'Leave this field empty',
  },
} as const;

type Status = 'idle' | 'sending' | 'ok' | 'mail';

export function BriefForm({ locale, idPrefix = 'brief', sendLabel }: { locale: Locale; idPrefix?: string; sendLabel?: string }) {
  const c = COPY[locale];
  const options = getPlanOptions(locale);
  const [plan, setPlan] = useState(options[0]?.value ?? '');
  const [status, setStatus] = useState<Status>('idle');
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const valid = (v: string | null | undefined) => !!v && options.some((o) => o.value === v);
    try {
      const q = new URLSearchParams(window.location.search).get('plan');
      if (valid(q)) setPlan(q!);
    } catch { /* noop */ }
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.<HTMLElement>('[data-plan]');
      const v = a?.dataset.plan;
      if (valid(v)) setPlan(v!);
      // pregunta guía: la escribe en el mensaje (una sola vez) y deja el cursor al final de su renglón
      const ask = (e.target as HTMLElement | null)?.closest?.<HTMLElement>('[data-ask]')?.dataset.ask;
      const box = formRef.current?.elements.namedItem('message');
      if (!ask || !(box instanceof HTMLTextAreaElement)) return;
      e.preventDefault();
      if (!box.value.includes(ask)) box.value = `${box.value.trimEnd()}${box.value.trim() ? '\n' : ''}${ask} `;
      const at = box.value.indexOf(ask) + ask.length;
      const eol = box.value.indexOf('\n', at);
      const end = eol < 0 ? box.value.length : eol;
      box.style.height = 'auto';
      box.style.height = `${box.scrollHeight}px`;
      box.focus({ preventScroll: true });
      box.setSelectionRange(end, end);
      box.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
    // options depende solo de locale
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    // Honeypot: un bot lo completa; respondemos "ok" sin mandar nada.
    if (String(fd.get('company') || '').trim()) { setStatus('ok'); return; }
    const origin = getOrigin();
    const message = String(fd.get('message') || '').trim();
    const payload = {
      name: String(fd.get('name') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      plan: String(fd.get('plan') || ''),
      // El origen va al final del mensaje porque es lo que la función ya guarda en el CRM y manda en el aviso.
      message: [message, originNote()].filter(Boolean).join('\n\n'),
      locale,
      page: window.location.pathname,
      referrer: origin?.from,
      landing: origin?.landing,
      ...origin?.utm,
    };
    const planLabel = options.find((o) => o.value === payload.plan)?.label ?? payload.plan;

    const fallback = () => {
      const body = [
        `${c.name}: ${payload.name}`,
        `${c.email}: ${payload.email}`,
        `${c.plan}: ${planLabel}`,
        message ? `${c.message}: ${message}` : '',
        `${c.from}: ${payload.page}`,
      ].filter(Boolean).join('\n');
      window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(c.subject)}&body=${encodeURIComponent(body)}`;
      setStatus('mail');
    };

    if (!WEBHOOK) { fallback(); return; }
    setStatus('sending');
    try {
      const res = await fetch(WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus('ok');
      track('generate_lead', { form: 'brief', plan: payload.plan, locale, from: origin?.from, landing: origin?.landing });
      formRef.current?.reset();
    } catch {
      fallback();
    }
  };

  if (status === 'ok' || status === 'mail') {
    return (
      <div className="brief-done" role="status" aria-live="polite">
        {status === 'ok' ? (
          <>
            <p className="brief-done-title">{c.okTitle}</p>
            <p>{c.okText}</p>
            <a href={SITE.calendlyUrl} target="_blank" rel="noopener noreferrer" data-event="calendly_click" className="brief-btn">
              {c.okCta} →
            </a>
          </>
        ) : (
          <>
            <p className="brief-done-title">{c.mailTitle}</p>
            <p>
              {c.mailText} <a href={`mailto:${SITE.email}`} className="link">{SITE.email}</a>.
            </p>
          </>
        )}
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      className="brief-form"
      onSubmit={onSubmit}
      data-form="brief"
      // Sin JS: el navegador arma un email con los campos (caída de último recurso).
      action={`mailto:${SITE.email}`}
      method="post"
      encType="text/plain"
    >
      <label className="brief-label">
        {c.name}
        <input className="brief-input" type="text" name="name" autoComplete="name" required />
      </label>
      <label className="brief-label">
        {c.email}
        <input className="brief-input" type="email" name="email" autoComplete="email" required />
      </label>
      <label className="brief-label">
        {c.need}
        <select id={`${idPrefix}-plan`} className="brief-input" name="plan" value={plan} onChange={(e) => setPlan(e.target.value)}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </label>
      <label className="brief-label">
        <span>{c.msg} <span className="brief-opt">{c.optional}</span></span>
        {/* v5.1: la ayuda va como texto visible (antes era el placeholder; se borraba al escribir) */}
        <span className="brief-hint">{c.msgPh}</span>
        <textarea id={`${idPrefix}-message`} className="brief-input" name="message" rows={3} />
      </label>
      {/* Honeypot: oculto para personas y lectores de pantalla. */}
      <div className="brief-hp" aria-hidden="true">
        <label htmlFor={`${idPrefix}-company`}>{c.hp}</label>
        <input id={`${idPrefix}-company`} type="text" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" className="brief-btn" disabled={status === 'sending'}>
        {status === 'sending' ? c.sending : (sendLabel ?? c.send)}
      </button>
      <p className="brief-after">{c.after}</p>
    </form>
  );
}
