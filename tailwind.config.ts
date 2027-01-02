import type { Config } from "tailwindcss";
import { withUt } from "uploadthing/tw";

const config: Config = withUt({
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
            background: "var(--background)",
            foreground: "var(--foreground)",
            border: "var(--border)",
            ring: "var(--ring)",
            primary: "var(--primary)",
            "primary-foreground": "var(--primary-foreground)",
},
    },
  },
  plugins: [],
});
export default config;
