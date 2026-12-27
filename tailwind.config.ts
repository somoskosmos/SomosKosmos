import type { Config } from 'tailwindcss';

// Tokens de la home v4 de Coti (design/coti-v4/Home-v4.dc.html). Los valores viven en app/globals.css.
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './content/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    container: { center: true, padding: { DEFAULT: 'clamp(1.5rem, calc(26.67vw - 4.5rem), 2rem)', md: '4rem', lg: '7rem' }, screens: { '2xl': '1384px' } },
    extend: {
      colors: {
        bg: 'var(--color-bg)',
        surface: 'var(--color-surface)',
        ink: 'var(--color-ink)',
        accent: { DEFAULT: 'var(--color-accent)', hover: 'var(--color-accent-hover)' },
        pink: 'var(--color-pink)',
        blue: 'var(--color-blue)',
        orange: 'var(--color-orange)',
        fg: { DEFAULT: 'var(--color-fg)', muted: 'var(--color-fg-muted)' },
        line: 'var(--color-line)',
        dot: 'var(--color-dot)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
      },
      fontSize: {
        hero: ['clamp(2.5rem, 7vw, 6rem)', { lineHeight: '0.92', letterSpacing: '-0.04em' }],
      },
      borderRadius: { sm: '0.5rem', md: '0.875rem', lg: '1.5rem', xl: '1.75rem', '2xl': '2.5rem' },
      spacing: { section: '5rem' },
      boxShadow: {
        card: '0 20px 40px rgba(0,0,0,.22)',
        pill: '0 10px 24px rgba(33,33,33,.2)',
        soft: '0 8px 20px rgba(33,33,33,.12)',
      },
      transitionTimingFunction: { spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)', out: 'cubic-bezier(.2,.7,.2,1)' },
    },
  },
  plugins: [],
};

export default config;
