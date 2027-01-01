import type { Metadata } from "next";
import { detailMetadata } from "@/app/(common)/detailMetadata";

export const metadata: Metadata = { title: "술 노트", ...detailMetadata };

export default function DrinkDetailLayout({ children }: { children: React.ReactNode }) {
    return children;
}
