import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      animation: {
        'blink': 'blink 1s step-end infinite',
        'float-1': 'float-gentle 6s ease-in-out infinite',
        'float-2': 'float-gentle-2 7s ease-in-out infinite 0.5s',
        'float-3': 'float-gentle 8s ease-in-out infinite 1s',
        'float-4': 'float-gentle-2 5.5s ease-in-out infinite 1.5s',
        'glow-pulse': 'glow-pulse 3s ease-in-out infinite',
        'slide-3d': 'slide-in-3d 0.8s ease-out forwards',
      },
      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        'float-gentle': {
          '0%, 100%': { transform: 'translateY(0px) translateX(0px) rotateX(0deg)' },
          '25%': { transform: 'translateY(-8px) translateX(4px) rotateX(2deg)' },
          '50%': { transform: 'translateY(-4px) translateX(-2px) rotateX(-1deg)' },
          '75%': { transform: 'translateY(-12px) translateX(3px) rotateX(1deg)' },
        },
        'float-gentle-2': {
          '0%, 100%': { transform: 'translateY(0px) translateX(0px)' },
          '33%': { transform: 'translateY(6px) translateX(-5px)' },
          '66%': { transform: 'translateY(-10px) translateX(3px)' },
        },
        'glow-pulse': {
          '0%, 100%': { textShadow: '0 0 10px currentColor, 0 0 20px currentColor' },
          '50%': { textShadow: '0 0 20px currentColor, 0 0 40px currentColor, 0 0 60px currentColor' },
        },
        'slide-in-3d': {
          from: { opacity: '0', transform: 'translateZ(-100px) translateY(20px)' },
          to: { opacity: '1', transform: 'translateZ(0) translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
