import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        sand: "#f6f1e8",
        pine: "#35524a",
        clay: "#bc6c25",
        fog: "#e6dfd2"
      }
    }
  },
  plugins: []
};

export default config;
