import type { Config } from 'tailwindcss';
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { ink: '#07101f', panel: '#0d1728', electric: '#38bdf8' },
    boxShadow: { glow: '0 0 40px rgba(56,189,248,.18)' },
    backgroundImage: { grid: 'linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)' }
  } },
  plugins: [],
} satisfies Config;
