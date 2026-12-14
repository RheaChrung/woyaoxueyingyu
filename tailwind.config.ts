import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: "#FFDC19",
          green: "#009F53",
          purple: "#793CC5",
          pink: "#F477B4",
          red: "#EF493E",
          blue: "#249FE5",
          orange: "#FFA229",
          lime: "#92D936",
          paper: "#FAF1E2",
          card: "#FFF9EC",
          muted: "#E5DFD4",
          ink: "#171612",
          // aliases for existing classnames
          cream: "#FAF1E2",
          warn: "#EF493E",
        },
        ink: {
          DEFAULT: "#171612",
          secondary: "#57524B",
          disabled: "#99948B",
        },
        state: {
          success: "#28B849",
          error: "#EF493E",
          active: "#FFDC19",
          locked: "#D9D5CE",
        },
      },
      fontFamily: {
        display: ["var(--font-noto)", "Noto Sans SC", "sans-serif"],
        body: ["var(--font-noto)", "Noto Sans SC", "system-ui", "sans-serif"],
      },
      boxShadow: {
        hard: "3px 4px 0 #171612",
        "hard-sm": "2px 3px 0 #171612",
        "hard-btn": "0 5px 0 #171612",
      },
      borderRadius: {
        ugly: "18px 12px 20px 14px",
        "ugly-btn": "13px 18px 12px 16px",
        blob: "48% 52% 46% 54% / 53% 45% 55% 47%",
      },
      maxWidth: {
        phone: "480px",
      },
    },
  },
  plugins: [],
};
export default config;
