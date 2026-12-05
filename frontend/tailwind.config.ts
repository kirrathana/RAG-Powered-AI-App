/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        nexus: {
          dark: "#08090f",
          card: "rgba(20, 21, 33, 0.75)",
          glass: "rgba(255, 255, 255, 0.03)",
          pink: "#f43f5e",
          magenta: "#ec4899",
          fuchsia: "#d946ef",
          purple: "#a855f7",
          violet: "#6366f1",
          gold: "#fbbf24",
          border: "rgba(244, 63, 94, 0.2)"
        }
      },
      boxShadow: {
        'glow-pink': '0 0 25px -3px rgba(236, 72, 153, 0.35)',
        'glow-purple': '0 0 25px -3px rgba(168, 85, 247, 0.35)',
        'glow-sm': '0 0 12px 0 rgba(236, 72, 153, 0.25)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
      },
      backdropBlur: {
        'xs': '2px',
        '2xl': '24px',
        '3xl': '32px',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        }
      }
    },
  },
  plugins: [],
};
