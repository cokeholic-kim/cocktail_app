import type { Metadata } from "next";

// 회원 화면은 검색에 나오지 않게 함
export const metadata: Metadata = { title: "회원", robots: { index: false } };

export default function MemberDetailLayout({ children }: { children: React.ReactNode }) {
    return children;
}
