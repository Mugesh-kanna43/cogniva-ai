/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cogniva: {
          bg: 'rgb(var(--bg-canvas) / <alpha-value>)',
          sidebar: 'rgb(var(--bg-sidebar) / <alpha-value>)',
          card: 'rgb(var(--bg-card) / <alpha-value>)',
          cardAlt: 'rgb(var(--bg-card-alt) / <alpha-value>)',
          border: 'rgb(var(--border-subtle) / <alpha-value>)',
          primary: 'rgb(var(--accent-primary) / <alpha-value>)',
          primaryHover: 'rgb(var(--accent-hover) / <alpha-value>)',
          secondary: 'rgb(var(--accent-secondary) / <alpha-value>)',
          success: '#10B981',
          warning: '#F59E0B',
          error: '#EF4444',
          text: 'rgb(var(--text-primary) / <alpha-value>)',
          muted: 'rgb(var(--text-secondary) / <alpha-value>)',
          subtle: 'rgb(var(--text-muted) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        soft: '0 1px 3px rgba(15, 23, 42, 0.05), 0 1px 2px rgba(15, 23, 42, 0.03)',
        card: 'var(--shadow-card)',
      },
    },
  },
  plugins: [],
};
