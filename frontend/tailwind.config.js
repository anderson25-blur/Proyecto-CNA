/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0B1F3A',
          deep: '#081629',
          mid: '#122D54',
          royal: '#1D4ED8',
        },
        gold: {
          DEFAULT: '#D97706',
          soft: '#F59E0B',
          pale: '#FEF3C7',
        },
        wine: {
          DEFAULT: '#9F1239',
          dark: '#881337',
        },
        mist: '#F8FAFC',
        line: '#E2E8F0',
      },
      fontFamily: {
        display: ['Outfit', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(11, 31, 58, 0.04), 0 12px 32px -18px rgba(11, 31, 58, 0.28)',
        lift: '0 24px 60px -28px rgba(11, 31, 58, 0.55)',
        glow: '0 10px 30px -10px rgba(217, 119, 6, 0.6)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgba(245, 158, 11, 0.55)' },
          '70%': { boxShadow: '0 0 0 8px rgba(245, 158, 11, 0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(245, 158, 11, 0)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s linear infinite',
        'pulse-ring': 'pulse-ring 2s ease-out infinite',
      },
    },
  },
  plugins: [],
};
