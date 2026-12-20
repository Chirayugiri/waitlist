/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Unbounded'", "'Instrument Sans'", "system-ui", "sans-serif"],
        sans: ["'Instrument Sans'", "system-ui", "-apple-system", "sans-serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        canvas: "#000000",
        obsidian: "#070709",
        surface: {
          DEFAULT: "#0A0A0D",
          elevated: "#111116",
        },
        mist: "#DDDDDD",
        ash: "#9E9EA8",
        muted: "#6B6B76",
        blood: "#840101",
        hot: "#C2141B",
        steel: "#19405B",
        line: {
          subtle: "rgba(221, 221, 221, 0.12)",
          strong: "rgba(221, 221, 221, 0.24)",
        },
      },
      letterSpacing: {
        tightest: "-0.04em",
        wordmark: "0.14em",
      },
    },
  },
  plugins: [],
};
