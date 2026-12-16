/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}", "./admin/index.html", "./admin/src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        mat: "#0E2744", "mat-deep": "#081A30", floor: "#ECEFF2", "floor-2": "#DCE2E8", ink: "#0B1B2B", paper: "#FFFFFF", "paper-alt": "#F3F5F8",
        "ink-soft": "#44505F", tape: "#C00000", "on-mat": "#B7C3D3", line: "#C9D1DA",
        // legacy aliases, kept so untouched components resolve to the new palette
        navy: "#0E2744", blue: "#0E2744", "blue-bright": "#C00000", red: "#C00000",
        "blue-soft": "#ECEFF2", "gray-light": "#F6F7F9", charcoal: "#0B1B2B", muted: "#44505F",
        "muted-strong": "#44505F", "on-navy-muted": "#B7C3D3",
      },
      fontFamily: {
        sans: ['"Public Sans Variable"', '"Public Sans Fallback"', "system-ui", "sans-serif"],
        display: ['"Big Shoulders Display Variable"', '"Big Shoulders Fallback"', "Impact", "sans-serif"],
      },
      maxWidth: { content: "1320px" },
      borderRadius: { DEFAULT: "2px" },
    },
  },
  plugins: [],
};
