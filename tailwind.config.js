/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'sci-primary': '#00ff88',
        'sci-secondary': '#00d4ff',
        'sci-accent': '#ff3366',
        'sci-warning': '#ffaa00',
        'sci-bg-dark': '#0a0e1a',
        'sci-bg-medium': '#151b2d',
        'sci-bg-light': '#1e2740',
        'sci-border': '#2d3a5a',
        'sci-text': '#e0e7ff',
        'sci-text-dim': '#8b93b0',
      },
      fontFamily: {
        'orbitron': ['Orbitron', 'sans-serif'],
        'rajdhani': ['Rajdhani', 'sans-serif'],
        'ibm-mono': ['IBM Plex Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
