/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        medical: {
          bg: '#090f14',
          panel: '#0f172a',
          accent: '#22d3ee',
          danger: '#be123c',
        },
      },
    },
  },
  plugins: [],
}
