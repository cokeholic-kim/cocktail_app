import type { Metadata } from "next";

// page.tsx가 브라우저에서 그리는 화면이라 검색에 보일 정보는 여기에 둠
export const metadata: Metadata = {
    // 아래 화면의 제목에도 사이트 이름이 붙게 template을 이어 줌
    title: { default: "달토끼의 한 잔, 오늘의 칵테일 추천", template: "%s | 술래" },
    description: "오늘 기분을 몇 가지만 답하면 달토끼 주모가 꼭 맞는 칵테일을 흔들어 드리는 칵테일 추천 게임이에요.",
    alternates: { canonical: "/today" },
    openGraph: {
        type: "website",
        siteName: "술래",
        locale: "ko_KR",
        images: "/assets/today-share.png",
    },
};

export default function TodayLayout({ children }: { children: React.ReactNode }) {
    return children;
}
