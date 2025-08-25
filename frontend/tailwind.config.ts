/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A',
        },
        gray: {
          50: '#FAFAFA',
          100: '#F4F4F5',
          200: '#E4E4E7',
          300: '#D4D4D8',
          400: '#A1A1AA',
          500: '#71717A',
          600: '#52525B',
          700: '#3F3F46',
          800: '#27272A',
          900: '#18181B',
        },
        slate: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',
        },
        success: {
          50: '#F0FDF4',
          100: '#DCFCE7',
          500: '#22C55E',
          600: '#16A34A',
          700: '#15803D',
        },
        warning: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
        },
        danger: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          500: '#EF4444',
          600: '#DC2626',
          700: '#B91C1C',
        },
      },
    },
  },
  plugins: [],
}



// import type { Config } from 'tailwindcss';

// const config: Config = {
//   content: [
//     './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
//     './src/components/**/*.{js,ts,jsx,tsx,mdx}',
//     './src/app/**/*.{js,ts,jsx,tsx,mdx}',
//   ],
//   theme: {
//     container: {
//       center: true,
//       padding: "2rem",
//       screens: {
//         "2xl": "1400px",
//       },
//     },
//     extend: {
//       fontFamily: {
//         sans: [
//           'system-ui',
//           '-apple-system',
//           'BlinkMacSystemFont',
//           'Segoe UI',
//           'Roboto',
//           'Helvetica Neue',
//           'Arial',
//           'sans-serif'
//         ],
//       },
//       fontSize: {
//         'display-2xl': ['4.5rem', { lineHeight: '1.1' }],
//         'display-xl': ['3.75rem', { lineHeight: '1.1' }],
//         'display-lg': ['3rem', { lineHeight: '1.1' }],
//         'display-md': ['2.25rem', { lineHeight: '1.2' }],
//         'display-sm': ['1.875rem', { lineHeight: '1.2' }],
//         'display-xs': ['1.5rem', { lineHeight: '1.2' }],
//       },
//       colors: {
//         blue: {
//           50: '#f0f5ff',
//           100: '#e6edff',
//           200: '#bfd4ff',
//           300: '#99bbff',
//           400: '#4d88ff',
//           500: '#0055ff',
//           600: '#004ce6',
//           700: '#003fbf',
//           800: '#003299',
//           900: '#00297d',
//         },
//         indigo: {
//           50: '#f5f3ff',
//           100: '#ede9fe',
//           200: '#ddd6fe',
//           300: '#c4b5fd',
//           400: '#9b82fc',
//           500: '#7c3aed',
//           600: '#6d28d9',
//           700: '#5b21b6',
//           800: '#4c1d95',
//           900: '#2e1065',
//         },
//         gray: {
//           50: '#F8FAFC',
//           100: '#F1F5F9',
//           200: '#E2E8F0',
//           300: '#CBD5E1',
//           400: '#94A3B8',
//           500: '#64748B',
//           600: '#475569',
//           700: '#334155',
//           800: '#1E293B',
//           900: '#0F172A',
//         },
//       },
//       boxShadow: {
//         'soft-sm': '0 2px 4px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.1)',
//         'soft-md': '0 3px 6px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.1)',
//         'soft-lg': '0 5px 15px rgba(0,0,0,0.05), 0 3px 6px rgba(0,0,0,0.1)',
//         'soft-xl': '0 10px 25px rgba(0,0,0,0.05), 0 5px 10px rgba(0,0,0,0.1)',
//       },
//       animation: {
//         'fade-in': 'fade-in 0.5s ease-in-out',
//         'slide-up': 'slide-up 0.5s ease-out',
//         'slide-down': 'slide-down 0.5s ease-out',
//       },
//       keyframes: {
//         'fade-in': {
//           '0%': { opacity: '0' },
//           '100%': { opacity: '1' },
//         },
//         'slide-up': {
//           '0%': { transform: 'translateY(10px)', opacity: '0' },
//           '100%': { transform: 'translateY(0)', opacity: '1' },
//         },
//         'slide-down': {
//           '0%': { transform: 'translateY(-10px)', opacity: '0' },
//           '100%': { transform: 'translateY(0)', opacity: '1' },
//         },
//       },
//       maxWidth: {
//         '8xl': '88rem',
//       },
//       backgroundImage: {
//         'gradient-primary': 'linear-gradient(to right, var(--tw-gradient-stops))',
//       },
//     },
//   },
//   safelist: [
//     'from-blue-600',
//     'to-indigo-600',
//     'from-blue-50',
//     'to-indigo-50',
//     'from-blue-100',
//     'to-indigo-100',
//     'from-gray-50',
//     'to-white',
//     'from-white',
//     'to-gray-50',
//   ],
//   plugins: [require("tailwindcss-animate")],
// };

// export default config; 