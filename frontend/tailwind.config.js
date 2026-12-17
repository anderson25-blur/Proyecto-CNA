/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#102A43',
          deep: '#0B1F33',
          mid: '#173F5F',
          royal: '#2563EB',
        },
        gold: {
          DEFAULT: '#0F8B8D',
          soft: '#14B8A6',
          pale: '#CCFBF1',
        },
        wine: {
          DEFAULT: '#9F1239',
          dark: '#881337',
        },
        mist: '#F4F7FB',
        line: '#E4EAF1',
      },
      fontFamily: {
        display: ['Outfit', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 2px 8px rgba(16, 42, 67, 0.045), 0 16px 38px -24px rgba(16, 42, 67, 0.24)',
        lift: '0 28px 70px -34px rgba(16, 42, 67, 0.48)',
        glow: '0 10px 28px -12px rgba(15, 139, 141, 0.42)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgba(20, 184, 166, 0.45)' },
          '70%': { boxShadow: '0 0 0 8px rgba(20, 184, 166, 0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(20, 184, 166, 0)' },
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
