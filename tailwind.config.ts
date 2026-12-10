import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f4f2ee",
        card: "#ffffff",
        ink: "#1d1b17",
        muted: "#6f6a60",
        line: "#e3ded4",
        accent: "#4b3ad1",
        accentSoft: "#eeeafd",
        warm: "#b45309",
        warmSoft: "#fdf1e3",
        good: "#15803d",
        goodSoft: "#e8f6ed",
      },
      fontFamily: {
        sans: [
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      borderRadius: { tile: "18px" },
      boxShadow: {
        tile: "0 1px 2px rgba(29,27,23,0.05), 0 8px 24px -18px rgba(29,27,23,0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
