import type { Metadata } from "next";
import { Suspense } from "react";
import MemberOnly from "@/app/(common)/components/MemberOnly";
import DrinkEditor from "./DrinkEditor";

export const metadata: Metadata = { title: "술 올리기", robots: { index: false } };

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function DrinkEditPage() {
    return (
        <MemberOnly need="member">
            <Suspense>
                <DrinkEditor />
            </Suspense>
        </MemberOnly>
    );
}
