/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          DEFAULT: '#0d0d0d',
          lighter: '#1a1a1a',
          border: '#262626',
        },
        primary: {
          DEFAULT: '#DC2626', 
          hover: '#cc0000', 
          light: '#EF4444',
        },
      },
    },
  },
  plugins: [],
}
