import type { Metadata } from "next";
import { detailMetadata } from "@/app/(common)/detailMetadata";

export const metadata: Metadata = { title: "칵테일 레시피", ...detailMetadata };

export default function CocktailDetailLayout({ children }: { children: React.ReactNode }) {
    return children;
}
