import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        midnight: {
          DEFAULT: "#081226",
          950: "#040814",
          900: "#050a16",
          800: "#081226",
          700: "#0d1b34",
          600: "#14264a",
          500: "#1d3159",
        },
        gold: {
          100: "#fdf3d8",
          200: "#f7e3b2",
          300: "#f2d492",
          400: "#e8b45a",
          500: "#d99a3a",
          600: "#b87a22",
          700: "#8f5c16",
        },
        cream: "#f7f1e3",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          '"Noto Sans SC"',
          "sans-serif",
        ],
        display: [
          '"Songti SC"',
          '"STSong"',
          '"Noto Serif SC"',
          '"Source Han Serif SC"',
          "Georgia",
          "serif",
        ],
      },
      boxShadow: {
        glow: "0 0 30px rgba(232, 180, 90, 0.35)",
        "glow-lg": "0 0 60px rgba(232, 180, 90, 0.45)",
        card: "0 18px 40px -18px rgba(0, 0, 0, 0.8)",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-out both",
        "scale-in": "scaleIn 0.35s cubic-bezier(0.2, 0.9, 0.25, 1.15) both",
        float: "float 6s ease-in-out infinite",
        toast: "toastIn 0.35s cubic-bezier(0.2, 0.9, 0.25, 1.2) both",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        scaleIn: {
          from: { opacity: "0", transform: "translateY(18px) scale(0.96)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        toastIn: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
