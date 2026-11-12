module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#090814",
        surface: {
          subtle: "rgba(255, 255, 255, 0.03)",
          base: "rgba(255, 255, 255, 0.06)",
          elevated: "rgba(255, 255, 255, 0.1)",
        },
        border: {
          subtle: "rgba(255, 255, 255, 0.08)",
          glow: "rgba(168, 85, 247, 0.35)",
        },
        accent: {
          purple: "#9333ea",
          violet: "#7c3aed",
          fuchsia: "#c026d3",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
