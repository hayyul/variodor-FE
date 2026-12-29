/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#f3f3f1',
        wall: '#dcddd9',
        ink: '#24272a',
        graphite: '#575c60',
        brand: '#d9141c',
      },
      fontFamily: {
        display: ['"Tenor Sans"', 'Optima', 'Candara', 'sans-serif'],
        body: ['Onest', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
