import type { Config } from 'tailwindcss';
export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B1020', emerald2: '#00A86B', flame: '#FF6B00',
        violet2: '#7C3AED', mist: '#F5F7FB'
      },
      fontFamily: { display: ['system-ui','Segoe UI','Roboto','sans-serif'] },
      boxShadow: { card: '0 10px 30px -12px rgba(11,16,32,.25)' }
    }
  },
  plugins: []
} satisfies Config;
