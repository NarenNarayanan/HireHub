/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#14162B",
          50: "#F3F3F6",
          100: "#E2E2E9",
          200: "#B9BACB",
          300: "#8F91AA",
          400: "#5C5E7C",
          500: "#14162B",
          600: "#111226",
          700: "#0D0E1D",
          800: "#0A0A15",
          900: "#06060D",
        },
        parchment: {
          DEFAULT: "#FAF6EE",
          dim: "#F1EBDE",
        },
        marigold: {
          DEFAULT: "#F0A857",
          50: "#FEF6EC",
          100: "#FCE9D2",
          400: "#F3B876",
          500: "#F0A857",
          600: "#D98C33",
          700: "#B36E22",
        },
        coral: {
          DEFAULT: "#E4573D",
          50: "#FDEEEB",
          100: "#FAD4CC",
          500: "#E4573D",
          600: "#C7422A",
        },
        sage: {
          DEFAULT: "#4F9D69",
          50: "#EBF5EE",
          100: "#CFE9D7",
          500: "#4F9D69",
          600: "#3D7D52",
        },
        slate: {
          DEFAULT: "#6B7280",
        },
      },
      fontFamily: {
        display: ["Fraunces", "ui-serif", "Georgia", "serif"],
        sans: ["General Sans", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.25rem",
      },
      boxShadow: {
        card: "0 1px 2px 0 rgba(20, 22, 43, 0.06), 0 1px 1px 0 rgba(20, 22, 43, 0.04)",
        "card-hover": "0 8px 24px -6px rgba(20, 22, 43, 0.16)",
      },
      keyframes: {
        "fill-strip": {
          from: { strokeDashoffset: "var(--strip-length)" },
          to: { strokeDashoffset: "0" },
        },
        "fade-up": {
          from: { opacity: 0, transform: "translateY(8px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: {
        "fill-strip": "fill-strip 1.1s ease-out forwards",
        "fade-up": "fade-up 0.4s ease-out forwards",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
