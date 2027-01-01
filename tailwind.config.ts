import type { Config } from "tailwindcss";

// 본문은 Pretendard, 파일을 받기 전에는 기기의 기본 한글 글꼴을 씀
const bodyFonts = ["Pretendard Variable", "Apple SD Gothic Neo", "Malgun Gothic", "system-ui", "sans-serif"];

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
                // 아래는 달토끼의 한 잔 화면에서 씀
                rise: { from: { transform: "scaleY(0)" }, to: { transform: "none" } },
                hop: { "40%": { transform: "translateY(-22px)" } },
                pop: { from: { transform: "scale(0.3)" }, to: { transform: "none" } },
                earTwitch: { "0%, 90%, 100%": { transform: "none" }, "94%": { transform: "rotate(-9deg)" } },
                earFlap: { from: { transform: "rotate(-7deg)" }, to: { transform: "rotate(9deg)" } },
                sparkle: {
                    "0%": { transform: "scale(0)" },
                    "40%": { transform: "scale(1.2)" },
                    "100%": { transform: "scale(0) rotate(60deg)" },
                },
            },
            animation: {
                rise: "rise 0.7s ease-out",
                hop: "hop 0.5s",
                pop: "pop 0.55s cubic-bezier(0.2, 1.5, 0.4, 1)",
                earTwitch: "earTwitch 5s infinite",
                earFlap: "earFlap 0.24s infinite alternate",
                sparkle: "sparkle 0.9s ease-out both",
            },
            // 제목 글꼴은 700만 받고 강조도 또렷해야 하므로 semibold를 700으로 맞춤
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
                muted: "#46433D",
                line: { DEFAULT: "#DAD8CF", strong: "#B4B2A6" },
                danger: "#B3202C",
            },
        },
        fontFamily: {
            body: bodyFonts,
            sans: bodyFonts,
            display: ["var(--font-display)", "Nanum Myeongjo", "serif"],
        },
    },
    plugins: [],
};
export default config;
