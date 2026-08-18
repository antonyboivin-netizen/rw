/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#14181A",
        slate: {
          950: "#0E1113",
          900: "#161B1E",
          800: "#20262A",
          700: "#2C343A",
          600: "#414B52",
          500: "#5B666D",
          400: "#8993A0",
          300: "#B4BCC0",
          200: "#D8DDE0",
          100: "#EEF1F2",
        },
        amber: {
          600: "#C4670C",
          500: "#E07B18",
          400: "#F0932B",
        },
        org: {
          DEFAULT: "var(--org-primary, #E07B18)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        xs: "3px",
      },
    },
  },
  plugins: [],
};
