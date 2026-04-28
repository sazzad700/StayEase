import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary:        '#FF385C',
        'primary-hover':'#E00B41',
        surface:        '#F7F7F7',
        dark:           '#222222',
        muted:          '#717171',
        border:         '#DDDDDD',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        card:        '0 2px 8px rgba(0,0,0,0.12)',
        'card-hover':'0 4px 16px rgba(0,0,0,0.18)',
        widget:      '0 6px 20px rgba(0,0,0,0.15)',
      },
      aspectRatio: {
        '4/3': '4 / 3',
      },
    },
  },
  plugins: [],
}

export default config
