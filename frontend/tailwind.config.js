/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: {
            50: "#eef4ff",
            100: "#d9e6ff",
            200: "#b3ccff",
            400: "#5a8dfb",
            500: "#3366f0",
            600: "#234fce",
            700: "#1c3da3",
          },
          green: {
            50: "#eafbf2",
            100: "#cdf5e0",
            400: "#34c98b",
            500: "#1aab70",
            600: "#138a5a",
          },
          purple: {
            50: "#f3eefd",
            100: "#e1d3fa",
            400: "#9a6cf0",
            500: "#7c3fe5",
            600: "#6328bf",
          },
        },
      },
      backgroundImage: {
        "brand-gradient":
          "linear-gradient(135deg, #3366f0 0%, #7c3fe5 55%, #1aab70 100%)",
      },
    },
  },
  plugins: [],
};
