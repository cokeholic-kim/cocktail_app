import type { Metadata } from "next";
import { detailMetadata } from "@/app/(common)/detailMetadata";

export const metadata: Metadata = { title: "모두의 레시피", ...detailMetadata };

export default function RecipeDetailLayout({ children }: { children: React.ReactNode }) {
    return children;
}
