import type { Metadata } from "next";
import { detailMetadata } from "@/app/(common)/detailMetadata";

export const metadata: Metadata = { title: "달토끼가 골라 준 한 잔", ...detailMetadata };

export default function TodayResultLayout({ children }: { children: React.ReactNode }) {
    return children;
}
