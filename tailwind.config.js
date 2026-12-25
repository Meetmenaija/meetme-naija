/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FFF0F5',
          100: '#FFE0EB',
          200: '#FFB8D2',
          300: '#FF85B3',
          400: '#FF4D94',
          500: '#F7317F',
          600: '#DE1B66',
          700: '#B81455',
          800: '#8F0F43',
          900: '#6B0A33',
          950: '#3D0620',
        },
        ink: {
          50: '#F6F6F7',
          100: '#EDEDEF',
          200: '#D7D7DB',
          300: '#B4B4BB',
          400: '#8A8A94',
          500: '#6B6B76',
          600: '#55555F',
          700: '#44444D',
          800: '#2B2B31',
          900: '#1A1A1F',
          950: '#0E0E11',
        },
      },
      fontFamily: {
        sans: ['Outfit', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
