import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './layouts/**/*.{ts,tsx}',
    './features/**/*.{ts,tsx}',
    './dashboard/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary deep royal indigo-slate (inspired by bespoke Indian heritage travel ateliers)
        forest: {
          DEFAULT: '#1E2D3B',
          dark: '#14202B',
          light: '#2C4052',
          soft: '#3B546B',
        },
        // Warm terracotta / sandstone saffron accent
        gold: {
          DEFAULT: '#C05E2F',
          light: '#D97B4A',
          dark: '#8E431F',
        },
        // Warm alabaster & sandstone parchment surfaces
        ivory: {
          DEFAULT: '#FBF7F0',
          warm: '#F4EDE2',
          deep: '#DECFC0',
        },
        charcoal: '#181513',
        muted: '#4F4741',
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'Georgia', 'serif'],
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 22px 54px -20px rgba(30, 45, 59, 0.2)',
        card: '0 10px 28px -12px rgba(35, 31, 29, 0.1)',
      },
    },
  },
  plugins: [],
};

export default config;
