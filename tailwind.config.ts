import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff8ff",
          100: "#dff0ff",
          200: "#c3e3ff",
          300: "#95d1ff",
          400: "#59b7f5",
          500: "#239be4",
          600: "#137fc3",
          700: "#1268a0",
          800: "#145580",
          900: "#123f61",
          950: "#0e2c47",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
