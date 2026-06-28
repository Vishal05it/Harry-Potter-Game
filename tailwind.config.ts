import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        hogwarts: {
          dark: "#0a0a1a",
          purple: "#1a0a2a",
          gold: "#c9a227",
          red: "#740001",
          green: "#1a472a",
        },
      },
      fontFamily: {
        magical: ["Cinzel", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
