import type { Metadata } from "next";

// page.tsx가 브라우저에서 그리는 화면이라 검색에 보일 정보는 여기에 둠
export const metadata: Metadata = {
    title: "이달의 우리 술, 함께 마시고 나누는 전통주",
    description: "매달 전통주 하나를 정해 다 같이 마셔 보고 테이스팅 노트를 나눠요. 이달의 술과 고른 까닭, 그 술로 만드는 칵테일을 확인해 보세요.",
    alternates: { canonical: "/monthly" },
};

export default function MonthlyLayout({ children }: { children: React.ReactNode }) {
    return children;
}
