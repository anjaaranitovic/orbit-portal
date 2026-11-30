import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
      colors: {
        canvas: "#FAFAF9",
        ink: "#1C1917",
        muted: "#57534E",
        line: "#E7E5E4",
        accent: { DEFAULT: "#C2410C", hover: "#9A3412", soft: "#FFF1EA" },
      },
    },
  },
  plugins: [],
};

export default config;
