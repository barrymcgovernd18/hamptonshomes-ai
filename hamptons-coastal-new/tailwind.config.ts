import type { Config } from 'tailwindcss'

// Hamptons Coastal: a graphite-grey site with warm off-white type.
// No blue. (The token names ink/tide are kept from the earlier navy theme.)
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        night: '#1C1D1F',
        panel: '#232427',
        'ink-deep': '#2A2B2E',
        ink: '#35363A',
        tide: '#ACA8A0',
        snow: '#F3F1EC',
        stone: '#E6E1D6',
        'stone-deep': '#D8D2C4',
        rule: 'rgba(243, 241, 236, 0.14)',
      },
      fontFamily: {
        serif: ['Georgia', 'Gelasio', 'Times New Roman', 'Times', 'serif'],
        sans: ['Georgia', 'Gelasio', 'Times New Roman', 'Times', 'serif'],
      },
      maxWidth: {
        page: '90rem',
        prose: '43rem',
      },
    },
  },
  plugins: [],
}
export default config
