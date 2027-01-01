import type { Metadata } from "next";

// page.tsx가 브라우저에서 그리는 화면이라 검색에 보일 정보는 여기에 둠
export const metadata: Metadata = {
    title: "집에 있는 재료로 칵테일 찾기",
    description: "가진 술과 재료를 고르면 지금 만들 수 있는 칵테일과 하나만 더 있으면 되는 칵테일을 알려 드려요.",
    alternates: { canonical: "/myingredients" },
};

export default function MyIngredientsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
