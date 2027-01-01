import type { Metadata } from "next";
import { detailMetadata } from "@/app/(common)/detailMetadata";

export const metadata: Metadata = { title: "우리 술", ...detailMetadata };

export default function LiquorDetailLayout({ children }: { children: React.ReactNode }) {
    return children;
}
