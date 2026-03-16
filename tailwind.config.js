/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        app: {
          bg: '#0A0A0B',
          card: '#141416',
          'card-light': '#1E1E21',
          surface: '#252528',
        },
        accent: {
          DEFAULT: '#00E676',
          light: '#69F0AE',
          dark: '#00C853',
        },
        semantic: {
          success: '#00E676',
          warning: '#FFB300',
          error: '#FF1744',
        },
        set: {
          warmup: '#00BCD4',
          failure: '#FF1744',
          drop: '#7C4DFF',
        },
        chart: {
          a: '#00E676',
          b: '#A371F7',
        },
        txt: {
          primary: '#FAFAFA',
          secondary: '#9E9E9E',
          tertiary: '#616161',
          disabled: '#424242',
        },
        border: {
          DEFAULT: '#2A2A2D',
          accent: '#00E676',
        },
        divider: '#1E1E21',
        lift: '#4A4A4D',
      },
      spacing: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
        xxl: '48px',
      },
      borderRadius: {
        sharp: '4px',
        med: '8px',
      },
      fontSize: {
        'display-lg': ['72px', { lineHeight: '1', fontWeight: '900' }],
        'display-md': ['48px', { lineHeight: '1', fontWeight: '900' }],
        'display-sm': ['32px', { lineHeight: '1.1', fontWeight: '900' }],
        'headline-lg': ['24px', { lineHeight: '1.2', fontWeight: '700' }],
        'headline-md': ['20px', { lineHeight: '1.3', fontWeight: '700' }],
        'body-lg': ['17px', { lineHeight: '1.5', fontWeight: '500' }],
        'body-md': ['15px', { lineHeight: '1.5', fontWeight: '500' }],
        caption: ['13px', { lineHeight: '1.4', fontWeight: '600' }],
        micro: ['11px', { lineHeight: '1.3', fontWeight: '600' }],
      },
      fontFamily: {
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      letterSpacing: {
        tight: '-0.5px',
        wide: '1.5px',
        'extra-wide': '2.5px',
      },
      height: {
        'btn-lg': '56px',
        'btn-md': '44px',
        'btn-sm': '36px',
        input: '48px',
        'set-indicator': '48px',
        'tab-bar': '56px',
        'rest-timer': '80px',
      },
      borderWidth: {
        thin: '1px',
        med: '2px',
        thick: '3px',
      },
      transitionDuration: {
        quick: '150ms',
        standard: '250ms',
        slow: '400ms',
      },
    },
  },
  plugins: [],
};
