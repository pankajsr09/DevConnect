/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ivory: '#F7F5F0',
        charcoal: '#141413',
        obsidian: '#111210',
        lime: {
          electric: '#C8F63A',
          neon: '#CCFF33',
          olive: '#4D6B00',
        },
      },
    },
  },
  plugins: [],
};
