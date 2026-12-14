/** Social IQ design tokens. Every colour, font and radius used in the app lives here. */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Dark, warm "ember" theme. Token names are kept from v1 so every screen restyles from here.
        ivory: { DEFAULT: '#210C06', 50: '#40190D', 100: '#2B1108', 200: '#4E2010', 300: '#62290F' },
        ink: { DEFAULT: '#FFF5EA', soft: '#F0D9C8', mute: '#D9B5A0', faint: '#A8826C' },
        plum: { DEFAULT: '#FF920F', 50: '#4A1E0B', 100: '#5A260D', 300: '#824322', 500: '#FFC04A', 700: '#FF920F', 900: '#E07A00' },
        navy: { DEFAULT: '#FFD166', 700: '#FFD166' },
        lavender: { DEFAULT: '#FFD27A', 50: '#33200F', 100: '#45280F', 300: '#5C2E06', 500: '#C77A2E' },
        sage: { DEFAULT: '#4CC27F', 50: '#17261B', 100: '#1D3324', 300: '#2E5A3A', 500: '#4CC27F', 700: '#5BD08C' },
        clay: { DEFAULT: '#FF8F6B', 50: '#3A1A12', 500: '#FF7A59' },
        line: '#5E2C15',
        cta: { DEFAULT: '#FFF2E5', ink: '#190D08' },
        burnt: '#A83B06',
      },
      fontFamily: {
        display: ['Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: { xl2: '1.25rem', xl3: '1.75rem' },
      boxShadow: {
        soft: 'inset 0 1px 0 rgba(255,255,255,.05), 0 14px 30px -18px rgba(0,0,0,.7)',
        lift: '0 2px 6px rgba(0,0,0,.25), 0 18px 40px -16px rgba(255,140,0,.35)',
      },
      keyframes: {
        rise: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'none' } },
        fade: { from: { opacity: 0 }, to: { opacity: 1 } },
        dot: { '0%,80%,100%': { opacity: 0.25 }, '40%': { opacity: 1 } },
        wave: { '0%,100%': { transform: 'scaleY(.35)' }, '50%': { transform: 'scaleY(1)' } },
        breathe: { '0%,100%': { transform: 'scale(1)' }, '50%': { transform: 'scale(1.06)' } },
      },
      animation: {
        rise: 'rise .45s cubic-bezier(.2,.7,.2,1) both',
        fade: 'fade .35s ease both',
        dot: 'dot 1.2s infinite',
        wave: 'wave 1s ease-in-out infinite',
        breathe: 'breathe 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
