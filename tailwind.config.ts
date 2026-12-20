import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#100D09",
        chocolate: "#24170F",
        royal: "#D4AF37",
        premium: "#FFD700",
        antique: "#A67C27",
        cream: "#FFF6E5",
        ivory: "#F8F4EA",
        brown: "#6B4226",
      },
      fontFamily: {
        cinzel: ["var(--font-cinzel)", "Georgia", "serif"],
        playfair: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        gold: "0 12px 40px rgba(212, 175, 55, 0.18)",
        "gold-lg": "0 20px 70px rgba(212, 175, 55, 0.28)",
        deep: "0 24px 60px rgba(0, 0, 0, 0.55)",
      },
    },
  },
  plugins: [],
};

export default config;
