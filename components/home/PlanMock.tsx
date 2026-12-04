import type { CSSProperties } from 'react';
import type { Locale } from '@/lib/site';
import type { PlanId } from '@/content/plans';

// Mockups animados en CSS de la v5.1 (design/coti-v5.1/Home-v5.1.dc.html, .mk) dentro del marco de cada
// plan. Reemplazan a las capturas de clientes. Decorativos: el contenedor (.pc-m) es aria-hidden y
// data-nosnippet. Las animaciones son CSS de tiempo y solo corren con html.motion (home.css).

type Vars = CSSProperties & Record<`--${string}`, string | number>;

const T = {
  es: {
    contact: 'Contacto', write: 'Escribinos', tabs: ['Inicio', 'Servicio 1', 'Servicio 2', 'Contacto'],
    ask: 'Consultar', send: 'Enviar', book: 'Reservá tu fecha', reserve: 'Reservar', booked: 'Reserva confirmada ✓',
    report: 'Informe mensual', chips: ['Ficha de Google ✓', 'Web al día ✓', 'Nuevo artículo ✓'], notice: 'Chequeo de visibilidad en IA',
  },
  en: {
    contact: 'Contact', write: 'Write to us', tabs: ['Home', 'Service 1', 'Service 2', 'Contact'],
    ask: 'Enquire', send: 'Send', book: 'Pick your date', reserve: 'Book', booked: 'Booking confirmed ✓',
    report: 'Monthly report', chips: ['Google profile ✓', 'Site up to date ✓', 'New article ✓'], notice: 'AI visibility check',
  },
} as const;

const Ln = ({ w, s }: { w: string; s?: CSSProperties }) => <span className="ln" style={{ width: w, ...s }} />;
const Blk = ({ s }: { s: CSSProperties }) => <span className="blk" style={s} />;

function LandingPage({ t }: { t: (typeof T)[Locale] }) {
  return (
    <div style={{ padding: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ width: 46, height: 12, borderRadius: 99, background: '#212121' }} />
        <span style={{ display: 'flex', gap: 6 }}>
          <i className="ln" style={{ width: 24, margin: 0 }} /><i className="ln" style={{ width: 24, margin: 0 }} /><i className="ln" style={{ width: 24, margin: 0 }} />
        </span>
      </div>
      <div className="blk" style={{ background: '#95E84B', padding: '18px 14px', marginTop: 14 }}>
        <Ln w="80%" s={{ height: 16, background: '#212121' }} />
        <Ln w="55%" s={{ height: 16, background: '#212121' }} />
        <Ln w="70%" s={{ background: 'rgba(33,33,33,.3)' }} />
        <span className="bt" style={{ marginTop: 8 }}>{t.contact}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
        <Blk s={{ height: 60, background: '#ED7BF5', margin: 0 }} />
        <Blk s={{ height: 60, background: '#6BAAF8', margin: 0 }} />
        <Blk s={{ height: 60, background: '#EF7652', margin: 0 }} />
      </div>
      <Ln w="90%" s={{ marginTop: 14 }} /><Ln w="75%" /><Ln w="85%" />
      <Blk s={{ height: 110, background: '#6BAAF8' }} />
      <Ln w="80%" /><Ln w="60%" />
      <div className="blk" style={{ background: '#212121', padding: '16px 14px', marginBottom: 0 }}>
        <Ln w="60%" s={{ background: '#555555' }} />
        <span className="bt" style={{ background: '#95E84B', color: '#212121' }}>{t.write}</span>
      </div>
    </div>
  );
}

export function PlanMock({ id, locale }: { id: PlanId; locale: Locale }) {
  const t = T[locale];
  if (id === 'esencial') {
    // Una página que scrollea sola (dos copias para el empalme).
    return (
      <div className="mk">
        <div className="pg"><div className="scr"><LandingPage t={t} /><LandingPage t={t} /></div></div>
      </div>
    );
  }
  if (id === 'completo') {
    // Pestañas que cambian de vista.
    const delays = ['0s', '-6s', '-4s', '-2s'];
    return (
      <div className="mk">
        <div className="pg">
          <div style={{ display: 'flex', gap: 4, padding: 10, borderBottom: '1px solid #D6D4CE', flexWrap: 'wrap' }}>
            {t.tabs.map((x, i) => <span key={x} className="tb" style={{ animationDelay: delays[i] }}>{x}</span>)}
          </div>
          <div style={{ position: 'absolute', inset: '50px 0 0' }}>
            <div className="pv">
              <Blk s={{ height: 120, background: '#95E84B', marginTop: 0 }} />
              <Ln w="85%" /><Ln w="65%" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12 }}>
                <Blk s={{ height: 70, background: '#ED7BF5', margin: 0 }} />
                <Blk s={{ height: 70, background: '#6BAAF8', margin: 0 }} />
              </div>
            </div>
            <div className="pv" style={{ animationDelay: '-6s' }}>
              <Blk s={{ height: 120, background: '#ED7BF5', marginTop: 0 }} />
              <Ln w="70%" s={{ height: 14, background: '#212121' }} /><Ln w="90%" /><Ln w="80%" /><Ln w="60%" />
              <span className="bt" style={{ marginTop: 8 }}>{t.ask}</span>
            </div>
            <div className="pv" style={{ animationDelay: '-4s' }}>
              <Blk s={{ height: 120, background: '#6BAAF8', marginTop: 0 }} />
              <Ln w="60%" s={{ height: 14, background: '#212121' }} /><Ln w="85%" /><Ln w="75%" />
              <Blk s={{ height: 60, background: '#EF7652' }} />
            </div>
            <div className="pv" style={{ animationDelay: '-2s' }}>
              <Ln w="55%" s={{ height: 14, background: '#212121' }} />
              <Blk s={{ height: 34, background: '#FFFFFF', border: '1px solid #D6D4CE' }} />
              <Blk s={{ height: 34, background: '#FFFFFF', border: '1px solid #D6D4CE' }} />
              <Blk s={{ height: 80, background: '#FFFFFF', border: '1px solid #D6D4CE' }} />
              <span className="bt" style={{ background: '#95E84B', color: '#212121' }}>{t.send}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (id === 'a-medida') {
    // Calendario: el cursor elige un día, toca "Reservar" y aparece la confirmación.
    const off = new Set([2, 9, 10, 20]);
    return (
      <div className="mk">
        <div className="pg" style={{ padding: 14 }}>
          <p style={{ margin: '0 0 4px', fontWeight: 700, fontSize: 15 }}>{t.book}</p>
          <Ln w="50%" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 5, marginTop: 12 }}>
            {Array.from({ length: 28 }, (_, i) => (
              <span key={i} className={`cl${off.has(i) ? ' off' : ''}${i === 17 ? ' sel' : ''}`} />
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 16 }}><span className="bt rsv">{t.reserve}</span></div>
          <div className="tst">{t.booked}</div>
          <svg className="mcur" width="20" height="22" viewBox="0 0 20 22">
            <path d="M2 2l15 8-7 2-3 7z" fill="#ED7BF5" stroke="#212121" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    );
  }
  // Plan mensual: informe con barras que crecen.
  const bars = [30, 38, 35, 50, 58, 55, 74, 92];
  return (
    <div className="mk">
      <div className="pg" style={{ padding: 14 }}>
        <p style={{ margin: 0, fontWeight: 700, fontSize: 15 }}>{t.report}</p>
        <Ln w="40%" />
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: '55%', marginTop: 14, padding: 12, background: '#FFFFFF', borderRadius: 10, boxSizing: 'border-box' }}>
          {bars.map((h, i) => (
            <span key={i} className="br" style={{ '--h': `${h}%`, animationDelay: `${(i * 0.12).toFixed(2)}s`, ...(i === bars.length - 1 ? { background: '#95E84B' } : null) } as Vars} />
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {t.chips.map((x) => (
            <span key={x} style={{ background: '#FFFFFF', border: '1px solid #D6D4CE', borderRadius: 99, padding: '6px 10px', fontSize: 12, fontWeight: 700 }}>{x}</span>
          ))}
        </div>
        <div className="pop" style={{ position: 'absolute', right: 14, top: 48, background: '#212121', color: '#F7F6F3', fontSize: 13, fontWeight: 700, padding: '8px 12px', borderRadius: '4px 14px 14px 14px' }}>
          {/* Aviso de un ítem del plan Base (lista v1: chequeo de visibilidad en IA); sin reseñas, que no están en el plan */}
          {t.notice} <span style={{ color: '#95E84B' }}>✓</span>
        </div>
      </div>
    </div>
  );
}
