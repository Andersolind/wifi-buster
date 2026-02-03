/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#0a0e17',
          card: '#111827',
          'card-hover': '#1a2236',
          border: '#1e293b',
        },
        accent: {
          DEFAULT: '#00e5ff',
          dim: 'rgba(0, 229, 255, 0.2)',
          glow: 'rgba(0, 229, 255, 0.4)',
        },
        mmwave: {
          DEFAULT: '#ff6b35',
          dim: 'rgba(255, 107, 53, 0.2)',
        },
        audio: {
          DEFAULT: '#7c4dff',
          dim: 'rgba(124, 77, 255, 0.2)',
        },
        fusion: {
          DEFAULT: '#00e676',
          dim: 'rgba(0, 230, 118, 0.2)',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', '"SF Mono"', 'monospace'],
        display: ['"Space Grotesk"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'fade-in': 'fade-in 0.5s ease-out',
        'slide-up': 'slide-up 0.5s ease-out',
        'slide-in-right': 'slide-in-right 0.4s ease-out',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.5 },
        },
        'fade-in': {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        'slide-up': {
          from: { opacity: 0, transform: 'translateY(20px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        'slide-in-right': {
          from: { opacity: 0, transform: 'translateX(20px)' },
          to: { opacity: 1, transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};
