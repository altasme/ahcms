/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#102A43", blue: "#1769AA", "blue-bright": "#2386D1", red: "#C00000",
        "blue-soft": "#EAF4FB", "gray-light": "#F5F7FA", charcoal: "#263238",
        muted: "#667085", "muted-strong": "#5E6B7D", "on-navy-muted": "#9AA4B2", line: "#E4E7EC",
      },
      fontFamily: { sans: ['"Inter Variable"', '"Inter Fallback"', "system-ui", "sans-serif"] },
      maxWidth: { content: "1240px" },
      boxShadow: { card: "0 1px 2px rgba(16,42,67,.06), 0 8px 24px rgba(16,42,67,.06)" },
      borderRadius: { DEFAULT: "8px" },
    },
  },
  plugins: [],
};
