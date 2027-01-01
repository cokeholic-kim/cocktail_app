"use client";

import Link from "next/link";
import MemberPageLink from "@/app/(common)/components/MemberPageLink";
import { NoticePanel } from "@/app/(common)/components/dataStateNotice";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import type { Recipe } from "@/app/(recipes)/recipe";
import RecipeCard from "@/app/(recipes)/RecipeCard";

/** 최근 한 달 동안 좋아요를 많이 받은 회원 레시피 */
export default function PopularRecipes({ when }: { when: "filled" | "empty" }) {
    const recipes = useApiBody<Recipe[]>("/recipe/getPopular");

    if (!recipes?.ok || (recipes.data.length > 0) !== (when === "filled")) {
        return null;
    }
    return (
        <section className={`${uiTokenStyles.layout.gutter} pt-8 md:pt-14`}>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h2 className={uiTokenStyles.heading.section}>요즘 인기 있는 회원 레시피</h2>
                <Link href="/recipes" className={`${uiTokenStyles.button.text} font-semibold text-ink`}>
                    모두의 레시피 보기
                </Link>
            </div>
            {recipes.data.length === 0 && (
                <NoticePanel title="첫 레시피를 기다리고 있어요" description="나만의 칵테일을 올리고 사람들의 반응을 받아 보세요.">
                    <MemberPageLink href="/recipes/edit" reason="recipe" className={uiTokenStyles.button.primary}>
                        레시피 올리기
                    </MemberPageLink>
                </NoticePanel>
            )}
            <div className={uiTokenStyles.layout.grid}>
                {recipes.data.map((recipe) => (
                    <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
            </div>
        </section>
    );
}
