import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#FFFFFF', foreground: '#1a1a1a' },
        secondary: { DEFAULT: '#f5f5f5', foreground: '#1a1a1a' },
        accent: { DEFAULT: '#e8e8e8', foreground: '#1a1a1a' },
        muted: { DEFAULT: '#a3a3a3', foreground: '#fafafa' },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
