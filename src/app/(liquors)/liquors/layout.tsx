import type { Metadata } from "next";

// page.tsx가 브라우저에서 그리는 화면이라 검색에 보일 정보는 여기에 둠
export const metadata: Metadata = {
    // 아래 화면의 제목에도 사이트 이름이 붙게 template을 이어 줌
    title: { default: "우리 술, 전통주 이야기와 칵테일", template: "%s | 술래" },
    description: "문배주, 안동소주, 막걸리 같은 우리 술의 지역과 도수, 원료와 이야기를 읽고 그 술로 만드는 칵테일을 찾아보세요.",
    alternates: { canonical: "/liquors" },
};

export default function LiquorsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
