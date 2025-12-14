/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Warm, inviting palette for a friendly pet service
        cream: {
          50: '#FFFEF7',
          100: '#FEFCEB',
          200: '#FDF8D4',
          300: '#FBF3B8',
          400: '#F7E98F',
          500: '#F3DE66',
        },
        sage: {
          50: '#F6F7F4',
          100: '#E8EBE3',
          200: '#D4DAC9',
          300: '#B5C0A4',
          400: '#95A67E',
          500: '#7A8C62',
          600: '#5F6E4D',
          700: '#4A5640',
          800: '#3D4636',
          900: '#343C2F',
        },
        terracotta: {
          50: '#FDF6F3',
          100: '#FCE8E1',
          200: '#FAD5C7',
          300: '#F5B8A1',
          400: '#EE9272',
          500: '#E4714B',
          600: '#D15835',
          700: '#AE4629',
          800: '#8F3B26',
          900: '#753524',
        },
        charcoal: {
          50: '#F6F6F6',
          100: '#E7E7E7',
          200: '#D1D1D1',
          300: '#B0B0B0',
          400: '#888888',
          500: '#6D6D6D',
          600: '#5D5D5D',
          700: '#4F4F4F',
          800: '#454545',
          900: '#3D3D3D',
          950: '#262626',
        },
      },
      fontFamily: {
        // Clean, readable fonts suitable for older users
        display: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
        body: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        // Larger base sizes for readability
        'base': ['1.125rem', { lineHeight: '1.75rem' }],
        'lg': ['1.25rem', { lineHeight: '1.875rem' }],
        'xl': ['1.5rem', { lineHeight: '2rem' }],
        '2xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '3xl': ['2.25rem', { lineHeight: '2.75rem' }],
        '4xl': ['3rem', { lineHeight: '3.5rem' }],
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.08)',
        'softer': '0 8px 30px -4px rgba(0, 0, 0, 0.1)',
      },
    },
  },
  plugins: [],
};
