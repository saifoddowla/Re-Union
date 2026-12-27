/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}', './lib/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Heritage green — the institutional brand core
        forest: {
          50: '#E8F5E9',
          100: '#d3ead4',
          200: '#a7d5aa',
          300: '#6fb574',
          400: '#3f9447',
          500: '#2E7D32', // medium green
          600: '#1B5E20', // deep green (primary)
          700: '#154a19',
          800: '#103814',
          900: '#0b270e',
          950: '#061706',
        },
        // Warm gold accent
        gold: {
          50: '#fdf8ec',
          100: '#f9edca',
          200: '#f3d98e',
          300: '#F9A825', // golden yellow
          400: '#e8920f',
          500: '#C0A030', // warm accent
          600: '#a07c1f',
          700: '#7d5f18',
        },
        ink: {
          DEFAULT: '#1C1C1C',
          soft: '#3a3a3a',
          muted: '#616161',
          faint: '#9aa09a',
        },
        canvas: '#F7F5EF', // warm ivory page background
        surface: '#FFFFFF',
        hairline: '#E6E2D6',
      },
      fontFamily: {
        // Distinctive Bengali pairing — serif display + clean UI sans
        display: ['var(--font-tiro)', 'Tiro Bangla', 'Noto Serif Bengali', 'serif'],
        sans: ['var(--font-hind)', 'Hind Siliguri', 'Noto Sans Bengali', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16,40,18,0.04), 0 8px 24px -12px rgba(16,40,18,0.12)',
        lift: '0 4px 8px rgba(16,40,18,0.05), 0 24px 48px -24px rgba(16,40,18,0.25)',
        glow: '0 0 0 1px rgba(249,168,37,0.25), 0 12px 40px -12px rgba(249,168,37,0.35)',
      },
      letterSpacing: {
        tightest: '-0.04em',
      },
      transitionTimingFunction: {
        // Apple-style easing
        apple: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
        expo: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.8s cubic-bezier(0.16,1,0.3,1) forwards',
        'fade-in': 'fade-in 1s ease forwards',
        'scale-in': 'scale-in 0.6s cubic-bezier(0.16,1,0.3,1) forwards',
        float: 'float 6s ease-in-out infinite',
      },
      backgroundImage: {
        'mesh-forest':
          'radial-gradient(at 0% 0%, #2E7D32 0px, transparent 50%), radial-gradient(at 100% 0%, #154a19 0px, transparent 50%), radial-gradient(at 80% 100%, #1B5E20 0px, transparent 50%), radial-gradient(at 0% 100%, #0b270e 0px, transparent 50%)',
      },
    },
  },
  plugins: [],
};
