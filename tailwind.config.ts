import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Liquidglass theme colors
        glass: {
          50: 'rgba(255, 255, 255, 0.95)',
          100: 'rgba(255, 255, 255, 0.9)',
          200: 'rgba(255, 255, 255, 0.8)',
          300: 'rgba(255, 255, 255, 0.7)',
          400: 'rgba(255, 255, 255, 0.6)',
          500: 'rgba(255, 255, 255, 0.5)',
          600: 'rgba(255, 255, 255, 0.4)',
          700: 'rgba(255, 255, 255, 0.3)',
          800: 'rgba(255, 255, 255, 0.2)',
          900: 'rgba(255, 255, 255, 0.1)',
        },
        // Dark mode glass
        'dark-glass': {
          50: 'rgba(30, 30, 30, 0.95)',
          100: 'rgba(30, 30, 30, 0.9)',
          200: 'rgba(30, 30, 30, 0.8)',
          300: 'rgba(30, 30, 30, 0.7)',
          400: 'rgba(30, 30, 30, 0.6)',
          500: 'rgba(30, 30, 30, 0.5)',
          600: 'rgba(30, 30, 30, 0.4)',
          700: 'rgba(30, 30, 30, 0.3)',
          800: 'rgba(30, 30, 30, 0.2)',
          900: 'rgba(30, 30, 30, 0.1)',
        },
      },
      backgroundImage: {
        'gradient-glass-light': 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.85) 100%)',
        'gradient-glass-dark': 'linear-gradient(135deg, rgba(30, 30, 30, 0.95) 0%, rgba(30, 30, 30, 0.85) 100%)',
        'gradient-accent': 'linear-gradient(135deg, rgb(59, 130, 246) 0%, rgb(139, 92, 246) 100%)',
      },
      backdropFilter: {
        'glass': 'blur(10px) backdrop-filter',
      },
      boxShadow: {
        'glass-light': '0 8px 32px 0 rgba(31, 38, 135, 0.1)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
        'glass-lg': '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
      },
    },
  },
  plugins: [],
  darkMode: 'class',
};

export default config;
