import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f3f1ec",
        card: "#ffffff",
        ink: "#1a1917",
        muted: "#6b665d",
        faint: "#8d877c",
        line: "#e4dfd5",
        accent: "#4b3ad1",
        accentSoft: "#efecfd",
        warm: "#a15a12",
        warmSoft: "#fbf0e2",
        good: "#1c7a45",
        goodSoft: "#e7f5ec",
        bad: "#a3311f",
        badSoft: "#fbeeeb",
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
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      borderRadius: { tile: "20px", panel: "12px", control: "8px" },
      // Depth comes from layered transparent shadows, not from a border colour
      // that only works on one background.
      boxShadow: {
        tile: "0 0 0 1px rgb(26 25 23 / 0.055), 0 1px 2px -1px rgb(26 25 23 / 0.06), 0 2px 4px 0 rgb(26 25 23 / 0.035)",
        tileHover: "0 0 0 1px rgb(26 25 23 / 0.085), 0 1px 2px -1px rgb(26 25 23 / 0.08), 0 4px 10px -4px rgb(26 25 23 / 0.1)",
        panel: "0 0 0 1px rgb(26 25 23 / 0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
