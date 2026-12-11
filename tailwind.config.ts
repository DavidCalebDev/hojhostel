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
                hoj: {
                    green: "#1A0E06",
                    deep: "#140B05",
                    gold: "#F5B83D",
                    goldDark: "#E09A00",
                    orange: "#FF5A1F",
                    orangeDeep: "#D9420C",
                    cream: "#F7F3EE",
                    ink: "#1A0E06",
                    muted: "#7C6A5C",
                    line: "rgba(26,14,6,0.1)",
                },
                background: {
                    DEFAULT: "#F7F3EE",
                    soft: "#efe7dc"
                },
                panel: {
                    DEFAULT: "#ffffff",
                    2: "#F7F3EE"
                },
                line: "#ddd3c6",
                text: {
                    DEFAULT: "#1A0E06",
                    muted: "#7C6A5C"
                },
                orange: {
                    DEFAULT: "#FF5A1F",
                    2: "#D9420C",
                    soft: "rgba(255,90,31,0.15)"
                }
            },
            fontFamily: {
                sans: ["var(--sans)"],
                display: ["var(--serif)"],
                serif: ["var(--serif)"],
            },
            boxShadow: {
                glow: "0 10px 30px rgba(255,90,31,0.28)",
                card: "0 25px 70px rgba(0,0,0,0.35)",
            },
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
            }
        },
    },
    plugins: [],
};
export default config;
