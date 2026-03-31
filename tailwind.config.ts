import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        arena: {
          bg: "#0a0a1a",
          surface: "rgba(255,255,255,0.02)",
          border: "rgba(255,255,255,0.06)",
          "border-hover": "rgba(255,255,255,0.12)",
          gold: "#F59E0B",
          silver: "#C0C0C0",
          bronze: "#CD7F32",
        },
        stat: {
          coding: "#6366F1",
          projects: "#8B5CF6",
          experience: "#EC4899",
          networking: "#14B8A6",
          resilience: "#F59E0B",
          interviews: "#22C55E",
        },
      },
      fontFamily: {
        display: ["Space Grotesk", "system-ui", "sans-serif"],
        body: ["DM Sans", "system-ui", "sans-serif"],
      },
      animation: {
        "slide-in": "slideIn 0.3s ease",
        "fade-up": "fadeUp 1.2s ease forwards",
        "typing-bounce": "typingBounce 1.2s infinite",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
      },
      keyframes: {
        slideIn: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        fadeUp: {
          "0%": { opacity: "1", transform: "translate(-50%, -50%) scale(1)" },
          "100%": { opacity: "0", transform: "translate(-50%, -120%) scale(1.3)" },
        },
        typingBounce: {
          "0%, 60%, 100%": { transform: "translateY(0)", opacity: "0.3" },
          "30%": { transform: "translateY(-4px)", opacity: "1" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 20px rgba(245,158,11,0.2)" },
          "50%": { boxShadow: "0 0 40px rgba(245,158,11,0.4)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
