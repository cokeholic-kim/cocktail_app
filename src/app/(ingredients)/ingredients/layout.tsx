import type { Metadata } from "next";

// page.tsx가 브라우저에서 그리는 화면이라 검색에 보일 정보는 여기에 둠
export const metadata: Metadata = {
    // 아래 화면의 제목에도 사이트 이름이 붙게 template을 이어 줌
    title: { default: "칵테일 재료", template: "%s | 술래" },
    description: "진, 럼, 보드카부터 주스와 과일까지, 칵테일에 쓰는 재료와 그 재료로 만드는 칵테일을 찾아보세요.",
    alternates: { canonical: "/ingredients" },
};

export default function IngredientsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
