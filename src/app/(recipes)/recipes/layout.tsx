import type { Metadata } from "next";

// page.tsx가 브라우저에서 그리는 화면이라 검색에 보일 정보는 여기에 둠
export const metadata: Metadata = {
    // 아래 화면의 제목에도 사이트 이름이 붙게 template을 이어 줌
    title: { default: "모두의 레시피", template: "%s | 술래" },
    description: "술래 회원이 직접 만든 칵테일 레시피를 구경하고, 마음껏 바꿔 만들어 보세요.",
    alternates: { canonical: "/recipes" },
};

export default function RecipesLayout({ children }: { children: React.ReactNode }) {
    return children;
}
