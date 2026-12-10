/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#172033',
        muted: '#778196',
        violet: {
          25: '#faf9ff',
          50: '#f3f0ff',
          100: '#e8e2ff',
          500: '#7965e8',
          600: '#6853d5',
          700: '#5540bd',
        },
      },
      boxShadow: {
        soft: '0 14px 40px rgba(35, 40, 70, 0.07)',
      },
    },
  },
  plugins: [],
}
