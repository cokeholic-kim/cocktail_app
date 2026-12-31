import type { Metadata } from "next";
import MemberOnly from "@/app/(common)/components/MemberOnly";
import MyStories from "./MyStories";

export const metadata: Metadata = { title: "내가 쓴 글", robots: { index: false } };

export default function MyStoriesPage() {
    return (
        <MemberOnly need="editor">
            <MyStories />
        </MemberOnly>
    );
}
