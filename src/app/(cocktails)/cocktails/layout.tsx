import type { Metadata } from "next";

// page.tsx가 브라우저에서 그리는 화면이라 검색에 보일 정보는 여기에 둠
export const metadata: Metadata = {
    // 아래 화면의 제목에도 사이트 이름이 붙게 template을 이어 줌
    title: { default: "칵테일 레시피 모음", template: "%s | 술래" },
    description: "모히토, 마가리타, 네그로니 같은 칵테일의 재료와 만드는 법을 도수와 만드는 방법별로 찾아보세요.",
    alternates: { canonical: "/cocktails" },
};

export default function CocktailsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
