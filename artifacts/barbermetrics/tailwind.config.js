/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        barber: {
          bg: "#0F0F0F",
          lime: "#A3E635",
          gold: "#FACC15",
        },
      },
    },
  },
  plugins: [],
};
