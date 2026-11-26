/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#f4f0e7',
        ink: '#1c1916',
        muted: '#5e564e',
        line: '#e4d8c8',
        surface: '#fffdf9',
        accent: '#9c3418',
        danger: '#9f2430',
        good: '#1d6b45',
      },
      fontFamily: {
        sans: ['var(--font-outfit)', 'Segoe UI', 'sans-serif'],
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 16px 40px rgba(68, 42, 22, 0.08)',
      },
    },
  },
  plugins: [],
}
