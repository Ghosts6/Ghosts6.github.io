/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      keyframes: {
        movingColor: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        gradient: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        'bounce-up': {
          '0%, 20%, 50%, 80%, 100%': { transform: 'translateY(0)' },
          '40%': { transform: 'translateY(-10px)' },
          '60%': { transform: 'translateY(-6px)' },
        },
        'text-slide': {
          "0%, 100%": { transform: "translateY(0%)" },
          "50%": { transform: "translateY(-10%)" },
        },
        'quiz-pop': {
          '0%': { opacity: '0', transform: 'scale(0.3) rotate(-15deg)' },
          '60%': { opacity: '1', transform: 'scale(1.25) rotate(6deg)' },
          '100%': { opacity: '1', transform: 'scale(1) rotate(0deg)' },
        },
        'quiz-pop-sm': {
          '0%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.04)' },
          '100%': { transform: 'scale(1)' },
        },
        'quiz-shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-6px)' },
          '40%, 80%': { transform: 'translateX(6px)' },
        },
        'quiz-rise': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'quiz-glow': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(34, 197, 94, 0)' },
          '50%': { boxShadow: '0 0 32px 6px rgba(34, 197, 94, 0.45)' },
        },
      },
      animation: {
        movingColor: 'movingColor 10s infinite',
        gradient: 'gradient 3s ease infinite',
        'bounce-up': 'bounce-up 1.5s infinite',
        'text-slide': 'text-slide 2s ease-in-out infinite',
        'quiz-pop': 'quiz-pop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'quiz-pop-sm': 'quiz-pop-sm 0.35s ease-out',
        'quiz-shake': 'quiz-shake 0.4s ease-in-out',
        'quiz-rise': 'quiz-rise 0.5s ease-out both',
        'quiz-glow': 'quiz-glow 2s ease-in-out 1.2s 3',
      },
      backgroundImage: {
        gradientColor: 'linear-gradient(45deg, #a6e3ff, #85d3c8, #c7b3ff)',
      },
      colors: {
        primary: '#E0E2E5',
        secondary: '#F8F8F8',
        accent: '#3B82F6',
        'accent-hover': '#2563EB',
        text: '#1F2937',
        'dark-primary': '#1F2937',
        'dark-secondary': '#374151',
        'dark-accent': '#60A5FA',
        'dark-accent-hover': '#3B82F6',
        'dark-text': '#F3F4F6',
        'sun-yellow': '#FBBF24',
        'moon-blue': '#93C5FD',
        leet: {
          DEFAULT: '#17C3B2',
          hover: '#0B5563',
        },
      },
      boxShadow: {
        projectDefault: '0 8px 15px rgba(0, 0, 0, 0.2)',
        projectHover: '0 12px 20px rgba(0, 0, 0, 0.25)',
        projectActive: '0 4px 10px rgba(0, 0, 0, 0.2)',
        'custom-light': '0 4px 10px rgba(0, 0, 0, 0.2)',
        'custom-dark': '0 12px 20px rgba(255, 255, 255, 0.3)',
      },
      borderRadius: {
        leet: '10px',
        projectButton: '50px',
      },
      spacing: {
        '800px': '800px',
        '14px': '14px',
        '40px': '40px',
        45: '45px',
        200: '200px',
      },
      letterSpacing: {
        tightest: '.1rem',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      flex: {
        '1': '1 1 48%',
      },
      screens: {
        'md-lg': { min: '600px', max: '1200px' },
      },
    },
  },
  plugins: [require('tailwind-scrollbar')],
}
