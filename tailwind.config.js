import rtl from "tailwindcss-rtl";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { Kook: ["Kook"], kook: ["Kook", "sans-serif"] },
    },
  },
  plugins: [rtl],
};

