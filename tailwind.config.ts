import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#070809",
        panel: "#0d0f12",
        edge: "#1a1d22",
        ink: "#e7e9ec",
        sub: "#8a93a0",
        dim: "#5a626d",
        accent: "#7cf6c8",
        accent2: "#9b8cff",
        warn: "#ffba6b",
        crit: "#ff6b81",
      },
      fontFamily: {
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
        display: ["IBM Plex Sans", "system-ui", "sans-serif"],
        serif: ["IBM Plex Serif", "ui-serif", "Georgia", "serif"],
      },
      boxShadow: {
        glow: "0 0 24px -6px rgba(124,246,200,0.35)",
      },
    },
  },
  plugins: [],
};
export default config;
