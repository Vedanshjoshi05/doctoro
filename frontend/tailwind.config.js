/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { 50:'#eff6ff',100:'#dbeafe',500:'#3b82f6',600:'#2563eb',700:'#1d4ed8',900:'#1e3a8a' },
        success: { 50:'#f0fdf4', 500:'#22c55e', 700:'#15803d' },
        danger:  { 50:'#fef2f2', 500:'#ef4444', 700:'#b91c1c' },
      },
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      animation: { 'fade-in': 'fadeIn 0.3s ease-in', 'slide-up': 'slideUp 0.4s ease-out' },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
};
