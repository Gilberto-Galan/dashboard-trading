/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
      },
      colors: {
        accent: {
          500: "#00c2a8",
          700: "#0a8f82",
        },
      },
      boxShadow: {
        panel: "0 12px 40px rgba(3, 12, 28, 0.35)",
      },
    },
  },
  plugins: [],
};
