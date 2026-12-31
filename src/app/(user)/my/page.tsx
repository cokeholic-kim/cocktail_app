import type { Metadata } from "next";
import MyPageContent from "./MyPageContent";

export const metadata: Metadata = { title: "내 정보" };

export default function MyPage() {
    return <MyPageContent />;
}
