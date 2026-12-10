/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./*.html", "./assets/js/**/*.js"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#4361ee', light: '#6c8cff', dark: '#3451d1' },
        secondary: '#f72585',
        accent: '#4cc9f0',
        success: '#06d6a0',
        warning: '#ffbe0b',
        danger: '#ef476f',
        surface: '#ffffff',
        ink: { DEFAULT: '#0b1120', soft: '#334155', muted: '#64748b' },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      backgroundImage: {
        'gradient-prime': 'linear-gradient(135deg, #4361ee, #f72585)',
        'gradient-cool': 'linear-gradient(135deg, #4895ef, #4cc9f0)',
      },
      borderRadius: { xl: '32px' },
      boxShadow: {
        soft: '0 4px 12px rgba(0,0,0,.05)',
        lift: '0 12px 40px rgba(0,0,0,.08)',
      },
    },
  },
  plugins: [],
};