import type { Metadata } from "next";
import MemberOnly from "@/app/(common)/components/MemberOnly";
import NewsList from "./NewsList";

export const metadata: Metadata = { title: "소식함" };

export default function NewsPage() {
    return (
        <MemberOnly need="member">
            <NewsList />
        </MemberOnly>
    );
}
