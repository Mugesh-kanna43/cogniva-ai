/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cogniva: {
          bg: '#090914',
          sidebar: '#080812',
          card: '#141421',
          cardAlt: '#1B1A2B',
          border: '#25243A',
          primary: '#8955E9',
          primaryHover: '#7743D9',
          secondary: '#A78BFA',
          success: '#42C995',
          warning: '#F5A623',
          error: '#F06472',
          text: '#F5F3FF',
          muted: '#A4A1B5',
          subtle: '#73708A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 32px -8px rgba(137, 85, 233, 0.35)',
        card: '0 8px 30px rgba(4, 4, 12, 0.45)',
      },
    },
  },
  plugins: [],
};
