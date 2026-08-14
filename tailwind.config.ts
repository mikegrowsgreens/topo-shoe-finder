import type { Config } from "tailwindcss";

// Palette + type are decisions, not defaults — see DESIGN.md ("USGS quad map").
const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        stone: {
          50: "#EFEBDD",
          100: "#E6E1CF",
          200: "#D6D0B8",
        },
        card: "#F7F4EA",
        ink: "#1F2A1D",
        "ink-soft": "#54604F",
        contour: "#8A7A56",
        pine: "#24371F",
        "pine-deep": "#182615",
        woodland: "#3D6140",
        "woodland-soft": "#8FB98F",
        blaze: "#E8630C",
        "blaze-dark": "#C24F05",
        "blaze-deep": "#A84303",
        "contour-ink": "#6E6142",
      },
      fontFamily: {
        sans: ["var(--font-archivo)", "sans-serif"],
        mono: ["var(--font-plex-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
