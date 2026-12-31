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
            backgroundImage: {
                // 단청의 색띠. 머리말 아래 한 곳에만 씀
                dancheong:
                    "repeating-linear-gradient(90deg, #8F3B2C 0 28px, #DB6B3C 28px 42px, #EFBF55 42px 56px, #FFFFFF 56px 60px, #4E8471 60px 88px, #A9CDB8 88px 102px, #2F6E8F 102px 116px, #FFFFFF 116px 120px)",
            },
            keyframes: {
                fadeIn: {
                    from: { opacity: "0", transform: "scale(0.5)" },
                    to: { opacity: "1", transform: "scale(1)" },
                },
            },
            // 글꼴 파일은 500과 700만 받으므로 semibold도 700으로 맞춤
            fontWeight: { semibold: "700" },
            // 작은 글자도 또렷하게 보이도록 기본 14px보다 키움
            fontSize: { sm: ["15px", "22px"] },
            colors: {
                // 단청과 전통 안료에서 가져온 색
                // 뇌록: 단청 바탕의 녹색. 찾기 화면, 꼬리말, 고른 칩
                noerok: { DEFAULT: "#2C574A", line: "#577F72", soft: "#93B3A7", pale: "#DDE9E2" },
                // 석간주: 궁궐 기둥의 붉은색. 주 버튼, 현재 메뉴, 순서 숫자
                seokganju: "#8F3B2C",
                // 치자: 치자 열매로 물들인 노랑. 뇌록 바탕 위의 버튼
                chija: "#EFBF55",
                // 옥빛: 그림 바탕, 안내
                okbit: "#E4ECE5",
                // 먹: 본문, 잔 그림의 선
                ink: "#23211F",
                muted: "#58554E",
                line: { DEFAULT: "#DAD8CF", strong: "#B4B2A6" },
                danger: "#B3202C",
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
