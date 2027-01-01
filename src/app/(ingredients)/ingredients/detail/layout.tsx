import type { Metadata } from "next";
import { detailMetadata } from "@/app/(common)/detailMetadata";

export const metadata: Metadata = { title: "칵테일 재료", ...detailMetadata };

export default function IngredientDetailLayout({ children }: { children: React.ReactNode }) {
    return children;
}
