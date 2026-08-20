/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F4F6F2",
        ink: "#1E2A38",
        inkSoft: "#4B5A6B",
        brand: {
          DEFAULT: "#F1553B",
          dark: "#D2402A",
          light: "#FFE4DE",
        },
        nivel: {
          inicial: "#FF6B5B",
          kinder: "#FFC93C",
          primaria: "#2FB6A5",
          secundaria: "#7C5CFF",
        },
      },
      fontFamily: {
        display: ["'Baloo 2'", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      borderRadius: {
        sticker: "1.5rem",
      },
    },
  },
  plugins: [],
};
