const path = require("path");

const srcDir = path.join(__dirname, "src").replace(/\\/g, "/");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    `${srcDir}/app/**/*.{js,ts,jsx,tsx}`,
    `${srcDir}/components/**/*.{js,ts,jsx,tsx}`,
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#2563eb",
          600: "#1d4ed8",
          700: "#1e40af",
          800: "#1e3a8a",
          900: "#172554",
        },
        english: {
          navy: "#0f172a",
          blue: "#1e40af",
          cream: "#fefce8",
          amber: "#d97706",
          gold: "#b45309",
        },
      },
      fontFamily: {
        sans: ["system-ui", "Segoe UI", "Roboto", "sans-serif"],
        display: ["Georgia", "Cambria", "Times New Roman", "serif"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(0 0 0 / 0.04), 0 1px 2px -1px rgb(0 0 0 / 0.04)",
        "card-hover": "0 8px 30px -8px rgb(15 23 42 / 0.12), 0 4px 12px -4px rgb(0 0 0 / 0.06)",
        "card-chic": "0 4px 24px -4px rgb(15 23 42 / 0.08), 0 2px 8px -2px rgb(0 0 0 / 0.04)",
        "inner-soft": "inset 0 1px 0 0 rgb(255 255 255 / 0.06)",
      },
      borderRadius: {
        "2.5xl": "1.25rem",
        "3xl": "1.5rem",
      },
      backgroundImage: {
        "gradient-chic": "linear-gradient(180deg, #fefce8 0%, #fef9c3 30%, #fef3c7 100%)",
        "gradient-hero": "linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #1e40af 100%)",
      },
    },
  },
  plugins: [],
};
