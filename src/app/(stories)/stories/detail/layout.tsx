import type { Metadata } from "next";
import { detailMetadata } from "@/app/(common)/detailMetadata";

export const metadata: Metadata = { title: "우리 술 이야기", ...detailMetadata };

export default function StoryDetailLayout({ children }: { children: React.ReactNode }) {
    return children;
}
