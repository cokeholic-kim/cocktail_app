import type { Metadata } from "next";
import MemberOnly from "@/app/(common)/components/MemberOnly";
import TastingList from "./TastingList";

export const metadata: Metadata = { title: "만들어 본 잔" };

export default function TastingsPage() {
    return (
        <MemberOnly need="member">
            <TastingList />
        </MemberOnly>
    );
}
