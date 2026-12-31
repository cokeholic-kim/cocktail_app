import type { Config } from "tailwindcss";

const systemFonts = ["Apple SD Gothic Neo", "Malgun Gothic", "system-ui", "sans-serif"];

const config: Config = {
    darkMode: "class",
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        screens: {
            sm: "640px",
            md: "1024px",
            lg: "1280px",
        },
        extend: {
            keyframes: {
                fadeIn: {
                    from: { opacity: "0", transform: "scale(0.5)" },
                    to: { opacity: "1", transform: "scale(1)" },
                },
            },
            colors: {
                // 쪽빛: 주 버튼, 찾기 화면
                navy: { DEFAULT: "#1D3461", line: "#45608F", soft: "#8FA3C6", pale: "#DCE5F2" },
                // 옅은 쪽빛: 그림 바탕, 안내
                mist: "#E8EEF5",
                line: { DEFAULT: "#D3DBE6", strong: "#AEBBD0" },
                // 로고의 놋쇠색
                brass: { DEFAULT: "#B5792A", light: "#F0C27A", deep: "#8A5A17" },
                ink: "#1B2230",
                muted: "#4A566B",
                danger: "#A81D35",
            },
        },
        fontFamily: {
            body: ["var(--font-body)", ...systemFonts],
            sans: ["var(--font-body)", ...systemFonts],
            display: ["var(--font-display)", "Nanum Myeongjo", "serif"],
        },
    },
    plugins: [],
};
export default config;
