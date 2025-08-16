/***********************
 * Tailwind CSS config  *
 ***********************/
/** @type {import('tailwindcss').Config} */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './lib/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe', 
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444',
        // TODO: Add more colors
        customBlue: '#123456', // This is a bad practice - should use semantic naming
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
        'bounce-slow': 'bounce 2s infinite',
        'pulse-fast': 'pulse 0.5s infinite',
        // Intentionally bad performance animation
        'heavy-animation': 'heavyMove 0.1s ease-in-out infinite',
      },
      keyframes: {
        heavyMove: {
          '0%': { transform: 'translateX(0px) rotate(0deg) scale(1)' },
          '25%': { transform: 'translateX(10px) rotate(90deg) scale(1.1)' },
          '50%': { transform: 'translateX(0px) rotate(180deg) scale(1.2)' },
          '75%': { transform: 'translateX(-10px) rotate(270deg) scale(1.1)' },
          '100%': { transform: 'translateX(0px) rotate(360deg) scale(1)' },
        }
      },
      boxShadow: {
        'glow': '0 0 20px rgba(59, 130, 246, 0.5)',
        'heavy': '0 25px 50px -12px rgba(0, 0, 0, 0.9)', // Too heavy shadow
      }
    },
  },
  plugins: [
    // Adding plugin but not installing it - this will cause issues
    // require('@tailwindcss/forms'),
  ],
}
