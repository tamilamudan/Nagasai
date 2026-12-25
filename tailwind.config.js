/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        forest: '#1B4336',
        deep: '#102820',
        jade: '#2C5F4E',
        sage: '#375649',
        mist: '#F2F5F1',
        borderSoft: '#DDE4DE',
        gold: '#9B7218',
        metallic: '#F0D478',
        amberSoft: '#F8F2E2',
        silver: '#C2D0C8',
        ivory: '#FAFBF8',
        linen: '#F1F3EE',
        white: '#FFFFFF',
        charcoal: '#141D1A',
        muted: '#3E4E46',
      },
      fontFamily: {
        sans: ['Montserrat', 'system-ui', 'sans-serif'],
        display: ['Montserrat', 'system-ui', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
