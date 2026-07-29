/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#F1EDE3",
        ink: "#2B2620",
        teal: {
          DEFAULT: "#3D6B63",
          dark: "#294843",
        },
        mustard: {
          DEFAULT: "#B8853F",
          dark: "#8F6529",
        },
        rust: "#A6503F",
        line: "#D8D0BF",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["Inter", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
