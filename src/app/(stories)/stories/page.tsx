import type { Metadata } from "next";
import StoriesContent from "./StoriesContent";

export const metadata: Metadata = {
    title: "우리 술 이야기",
    description: "전통주와 칵테일을 다룬 에디터의 글을 읽어 보세요.",
    alternates: { canonical: "/stories" },
};

export default function StoriesPage() {
    return <StoriesContent />;
}
