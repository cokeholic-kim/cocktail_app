"use client";

import Link from "next/link";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import type { Recipe } from "@/app/(recipes)/recipe";
import RecipeCard from "@/app/(recipes)/RecipeCard";

/** 내 정보의 회원 레시피 구역 */
export default function MyRecipeLinks({ hasNewReaction }: { hasNewReaction: boolean }) {
    const favorites = useApiBody<Recipe[]>("/my/favoriteRecipes")?.data ?? [];

    return (
        <>
            <section>
                <h2 className={`${uiTokenStyles.heading.section} mb-4`}>내 레시피</h2>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                    <Link href="/my/recipes" className={uiTokenStyles.button.secondary}>
                        내 레시피와 반응 보기
                    </Link>
                    <Link href="/recipes/edit" className={uiTokenStyles.button.text}>
                        레시피 올리기
                    </Link>
                    {hasNewReaction && <span className="font-semibold text-seokganju">새 반응이 있어요</span>}
                </div>
            </section>
            {favorites.length > 0 && (
                <section>
                    <h2 className={`${uiTokenStyles.heading.section} mb-4`}>찜한 레시피 {favorites.length}개</h2>
                    <div className={uiTokenStyles.layout.grid}>
                        {favorites.map((recipe) => (
                            <RecipeCard key={recipe.id} recipe={recipe} />
                        ))}
                    </div>
                </section>
            )}
        </>
    );
}
