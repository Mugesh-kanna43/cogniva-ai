/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cogniva: {
          bg: 'var(--bg-canvas)',
          sidebar: 'var(--bg-sidebar)',
          card: 'var(--bg-card)',
          cardAlt: 'var(--bg-card-alt)',
          border: 'var(--border-subtle)',
          primary: 'var(--accent-primary)',
          primaryHover: 'var(--accent-hover)',
          secondary: 'var(--accent-secondary)',
          success: '#10B981',
          warning: '#F59E0B',
          error: '#EF4444',
          text: 'var(--text-primary)',
          muted: 'var(--text-secondary)',
          subtle: 'var(--text-muted)',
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
