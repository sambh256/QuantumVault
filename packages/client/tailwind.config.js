/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        quantum: {
          900: '#060b13',
          800: '#0d1527',
          700: '#14213d',
          600: '#1d2f54',
          accent: '#00f2fe',
          teal: '#4facfe',
          purple: '#7928ca'
        }
      }
    },
  },
  plugins: [],
}
