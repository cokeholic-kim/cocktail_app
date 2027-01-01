"use client";

import { Suspense } from "react";
import MemberPageLink from "@/app/(common)/components/MemberPageLink";
import FilterGroup from "@/app/(common)/components/FilterGroup";
import ListFallback from "@/app/(common)/components/ListFallback";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useQueryState } from "@/app/(common)/useQueryState";
import RecipeChunk from "../RecipeChunk";

const SORT_OPTIONS = [
    { value: "", label: "최신순" },
    { value: "popular", label: "좋아요순" },
];
const LIQUOR_OPTIONS = [
    { value: "", label: "전체" },
    { value: "1", label: "우리 술만" },
];

/** 주소에 큰 수를 적어도 요청이 쏟아지지 않게 막는 한도 */
const MAX_PAGE_COUNT = 50;

function RecipeList() {
    const { params, update } = useQueryState();
    const sort = params.get("sort") ?? "";
    const liquor = params.get("liquor") ?? "";
    // 뒤로 돌아와도 보던 자리가 남도록 몇 쪽까지 봤는지 주소에 적음
    const pageCount = Math.min(MAX_PAGE_COUNT, Math.max(1, Math.floor(Number(params.get("show"))) || 1));
    const filter = `${sort ? `&sort=${encodeURIComponent(sort)}` : ""}${liquor ? "&onlyLiquor=1" : ""}`;

    return (
        <div className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`}>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className={uiTokenStyles.heading.page}>모두의 레시피</h1>
                    <p className="mt-1 text-muted">회원들이 직접 만든 칵테일이에요. 마음껏 바꿔 만들어 보세요.</p>
                </div>
                <MemberPageLink href="/recipes/edit" reason="recipe" className={uiTokenStyles.button.primary}>
                    레시피 올리기
                </MemberPageLink>
            </div>
            <div className="mb-6 flex flex-col gap-x-8 gap-y-2 md:flex-row md:flex-wrap">
                <FilterGroup
                    label="순서"
                    options={SORT_OPTIONS}
                    selected={sort}
                    onSelect={(value) => update({ sort: value, show: "" })}
                />
                <FilterGroup
                    label="술"
                    options={LIQUOR_OPTIONS}
                    selected={liquor}
                    onSelect={(value) => update({ liquor: value, show: "" })}
                />
            </div>
            <div className={uiTokenStyles.layout.grid}>
                {Array.from({ length: pageCount }, (_, index) => (
                    <RecipeChunk
                        key={index}
                        page={index + 1}
                        filter={filter}
                        onMore={
                            index === pageCount - 1 && pageCount < MAX_PAGE_COUNT
                                ? () => update({ show: String(pageCount + 1) })
                                : undefined
                        }
                    />
                ))}
            </div>
        </div>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function RecipesPage() {
    return (
        <Suspense fallback={<ListFallback title="모두의 레시피" description="회원들이 직접 만든 칵테일이에요. 마음껏 바꿔 만들어 보세요." />}>
            <RecipeList />
        </Suspense>
    );
}
