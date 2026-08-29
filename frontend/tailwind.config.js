/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Identité visuelle de la Direction — à personnaliser ici uniquement.
        brand: {
          50: '#eef2f9',
          100: '#d7e0ee',
          200: '#b0c1dd',
          300: '#88a2cb',
          400: '#5c7fb3',
          500: '#3d6099',
          600: '#2c4a7c',
          700: '#1f3861',
          800: '#152747',
          900: '#0c1930',
          950: '#070f1d',
        },
        accent: {
          400: '#e0a94c',
          500: '#c8932f',
          600: '#a87825',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
