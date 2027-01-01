import type { Metadata } from "next";
import { Suspense } from "react";
import MemberOnly from "@/app/(common)/components/MemberOnly";
import EditLoader from "./EditLoader";

export const metadata: Metadata = { title: "글쓰기", robots: { index: false } };

export default function StoryEditPage() {
    return (
        <MemberOnly need="editor">
            <Suspense>
                <EditLoader />
            </Suspense>
        </MemberOnly>
    );
}
