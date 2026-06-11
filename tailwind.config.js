/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F7FBFF',
        'canvas-muted': '#F4F9FF',
        'canvas-deep': '#EEF6FF',
        surface: '#FFFFFF',
        foreground: '#1E293B',
        muted: '#64748B',
        border: '#DDE8F4',
        hover: '#EEF6FF',
        primary: {
          DEFAULT: '#3B82F6',
          foreground: '#FFFFFF',
          soft: '#E8F2FF',
        },
        success: { DEFAULT: '#10B981', soft: '#ECFDF5' },
        warning: { DEFAULT: '#F59E0B', soft: '#FFFBEB' },
        danger: { DEFAULT: '#EF4444', soft: '#FEF2F2' },
      },
      borderRadius: {
        DEFAULT: '12px',
        card: '16px',
        lg: '12px',
        xl: '12px',
        '2xl': '16px',
        '3xl': '16px',
      },
      boxShadow: {
        xs: '0 1px 2px rgba(30, 64, 120, 0.05)',
        sm: '0 1px 3px rgba(30, 64, 120, 0.07), 0 1px 2px rgba(30, 64, 120, 0.04)',
        card: '0 4px 24px rgba(30, 64, 120, 0.06)',
        modal: '0 12px 40px rgba(30, 64, 120, 0.1)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-sm': ['1.375rem', { lineHeight: '1.3', letterSpacing: '-0.02em', fontWeight: '600' }],
        'display-md': ['1.75rem', { lineHeight: '1.25', letterSpacing: '-0.025em', fontWeight: '600' }],
      },
      transitionDuration: {
        DEFAULT: '200ms',
      },
    },
  },
  plugins: [],
};
