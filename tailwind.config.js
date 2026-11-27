/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#06452F',
          lime: '#A8D832',
          mint: '#EDF3E8',
          surface: '#F3F5F1',
          white: '#FFFFFF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(6, 69, 47, 0.06)',
        'card-hover': '0 10px 28px rgba(6, 69, 47, 0.11)',
      },
    },
  },
  plugins: [],
};
