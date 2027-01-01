import type { Metadata } from "next";
import { Suspense } from "react";
import MemberOnly from "@/app/(common)/components/MemberOnly";
import RecipeEditor from "./RecipeEditor";

export const metadata: Metadata = { title: "레시피 올리기", robots: { index: false } };

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function RecipeEditPage() {
    return (
        <MemberOnly need="member" reason="recipe" loginTitle="로그인하면 레시피를 올릴 수 있어요">
            <Suspense>
                <RecipeEditor />
            </Suspense>
        </MemberOnly>
    );
}
