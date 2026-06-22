/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: '2rem',
    },
    extend: {
      colors: {
        navy: {
          50: '#E8ECF4',
          100: '#C5CFE3',
          200: '#9EB0CC',
          300: '#6B86B0',
          400: '#3F5E93',
          500: '#0F2B5B',
          600: '#0C234A',
          700: '#091B39',
          800: '#061328',
          900: '#030A14',
        },
        coral: {
          50: '#FFF0EA',
          100: '#FFD6C4',
          200: '#FFB999',
          300: '#FF9966',
          400: '#FF7D45',
          500: '#FF6B35',
          600: '#E55620',
          700: '#B8431A',
          800: '#8A3313',
          900: '#5C220D',
        },
        mint: {
          50: '#E6F8F4',
          100: '#B8EBDD',
          200: '#8ADECA',
          300: '#5CD1B7',
          400: '#3EC3A1',
          500: '#32A687',
          600: '#28856C',
          700: '#1E6451',
          800: '#144336',
          900: '#0A221B',
        },
        cream: {
          50: '#FDFCF9',
          100: '#F8F6F0',
          200: '#EFEBE0',
          300: '#E4DCCB',
          400: '#D6CBB3',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['Lato', '"Segoe UI"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'flame': 'flame 1s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        flame: {
          '0%, 100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
          '50%': { transform: 'scale(1.1) rotate(2deg)', opacity: '0.9' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      boxShadow: {
        'soft': '0 4px 20px rgba(15, 43, 91, 0.08)',
        'card': '0 8px 32px rgba(15, 43, 91, 0.1)',
        'glow': '0 0 24px rgba(62, 195, 161, 0.3)',
      },
    },
  },
  plugins: [],
};
