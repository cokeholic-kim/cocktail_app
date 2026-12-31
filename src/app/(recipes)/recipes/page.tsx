"use client";

import Link from "next/link";
import { Suspense } from "react";
import { DataStateNotice, NoticePanel } from "@/app/(common)/components/dataStateNotice";
import FilterGroup from "@/app/(common)/components/FilterGroup";
import LoadOnScroll from "@/app/(common)/components/LoadOnScroll";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import { useQueryState } from "@/app/(common)/useQueryState";
import type { RecipePage } from "../recipe";
import RecipeCard from "../RecipeCard";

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

interface RecipeChunkProps {
    page: number;
    filter: string;
    /** 마지막으로 보이는 쪽일 때만 있음 */
    onMore?: () => void;
}

/** 서버가 나눠 보내는 목록의 한 쪽 */
function RecipeChunk({ page, filter, onMore }: RecipeChunkProps) {
    const result = useApiBody<RecipePage>(`/recipe/getAll?page=${page}${filter}`);

    if (!result?.ok) {
        return (
            <div className="col-span-full">
                <DataStateNotice state={result ? "error" : "loading"} pageLabel="레시피" />
            </div>
        );
    }
    if (page === 1 && result.data.recipes.length === 0) {
        return (
            <div className="col-span-full">
                <NoticePanel
                    title={filter.includes("onlyLiquor") ? "우리 술을 쓴 레시피가 아직 없어요" : "아직 올라온 레시피가 없어요"}
                    description="첫 레시피를 올려 보세요. 공식 칵테일을 조금만 바꿔도 좋아요."
                />
            </div>
        );
    }
    return (
        <>
            {result.data.recipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
            {onMore && result.data.hasMore && <LoadOnScroll onNear={onMore} />}
        </>
    );
}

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
                <Link href="/recipes/edit" className={uiTokenStyles.button.primary}>
                    레시피 올리기
                </Link>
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
        <Suspense>
            <RecipeList />
        </Suspense>
    );
}
