"use client";

import { DataStateNotice, NoticePanel } from "@/app/(common)/components/dataStateNotice";
import LoadOnScroll from "@/app/(common)/components/LoadOnScroll";
import { useApiBody } from "@/app/(common)/useApiBody";
import type { RecipePage } from "./recipe";
import RecipeCard from "./RecipeCard";

interface RecipeChunkProps {
    page: number;
    filter: string;
    /** 마지막으로 보이는 쪽일 때만 있음 */
    onMore?: () => void;
}

/** 서버가 나눠 보내는 목록의 한 쪽 */
export default function RecipeChunk({ page, filter, onMore }: RecipeChunkProps) {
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
