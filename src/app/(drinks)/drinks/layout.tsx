import type { Metadata } from "next";

// page.tsx가 브라우저에서 그리는 화면이라 검색에 보일 정보는 여기에 둠
export const metadata: Metadata = {
    // 아래 화면의 제목에도 사이트 이름이 붙게 template을 이어 줌
    title: { default: "술 노트, 마셔 본 술의 테이스팅 노트", template: "%s | 술래" },
    description: "위스키, 맥주, 와인부터 우리 술까지. 마셔 본 술에 별점과 테이스팅 노트를 남기고 다른 사람과 이야기를 나눠 보세요.",
    alternates: { canonical: "/drinks" },
};

export default function DrinksLayout({ children }: { children: React.ReactNode }) {
    return children;
}
