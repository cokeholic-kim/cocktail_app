"use client";

import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import type { RecipePage } from "./recipe";
import RecipeCard from "./RecipeCard";

const CARD_COUNT = 8;

/** 이 칵테일이나 레시피를 바꿔 만든 회원 레시피. 없으면 자리도 만들지 않음 */
export default function RemixedRecipes({ baseQuery }: { baseQuery: string }) {
    const recipes = useApiBody<RecipePage>(`/recipe/getAll?page=1&sort=popular&${baseQuery}`)?.data?.recipes ?? [];

    if (recipes.length === 0) {
        return null;
    }
    return (
        <section className={`${uiTokenStyles.layout.gutter} pb-14`}>
            <h2 className={`${uiTokenStyles.heading.section} mb-4`}>이렇게 바꿔 만들었어요</h2>
            <div className={uiTokenStyles.layout.grid}>
                {recipes.slice(0, CARD_COUNT).map((recipe) => (
                    <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
            </div>
        </section>
    );
}
