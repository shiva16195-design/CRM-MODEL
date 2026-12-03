import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Neutral ink scale (app surfaces + text)
        ink: {
          950: '#0B0E14',
          900: '#12151C',
          800: '#1B1F2A',
          700: '#2A2F3D',
          600: '#454C5E',
          500: '#64708A',
          400: '#8891A6',
          300: '#B2B9C9',
          200: '#DCE0E9',
          100: '#EEF0F5',
          50: '#F7F8FB',
        },
        // Signal — the product's core accent, used for primary actions,
        // active nav, and anything tied to "the AI is speaking / acting"
        signal: {
          50: '#F1F1FE',
          100: '#E4E4FD',
          200: '#C9CAFB',
          300: '#A4A5F7',
          400: '#7B7DF0',
          500: '#5457E5',
          600: '#4238D1',
          700: '#372EAD',
          800: '#2E278A',
          900: '#28246F',
        },
        success: { 50: '#EFFAF3', 500: '#189B5C', 600: '#127E4A' },
        warning: { 50: '#FFF8EC', 500: '#B5750B', 600: '#93600A' },
        danger: { 50: '#FDF1F1', 500: '#C23A3A', 600: '#A32E2E' },
        info: { 50: '#EEF8FB', 500: '#0E7C93', 600: '#0B6478' },
      },
      fontFamily: {
        display: ['"Sora"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 18, 28, 0.04), 0 1px 8px rgba(15, 18, 28, 0.04)',
        popover: '0 8px 24px rgba(15, 18, 28, 0.12), 0 2px 6px rgba(15, 18, 28, 0.06)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
      },
      keyframes: {
        pulseDot: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
        wave: {
          '0%, 100%': { transform: 'scaleY(0.3)' },
          '50%': { transform: 'scaleY(1)' },
        },
      },
      animation: {
        pulseDot: 'pulseDot 1.4s ease-in-out infinite',
        wave1: 'wave 1.0s ease-in-out infinite',
        wave2: 'wave 1.0s ease-in-out infinite -0.2s',
        wave3: 'wave 1.0s ease-in-out infinite -0.4s',
        wave4: 'wave 1.0s ease-in-out infinite -0.1s',
        wave5: 'wave 1.0s ease-in-out infinite -0.3s',
      },
    },
  },
  plugins: [],
} satisfies Config;
