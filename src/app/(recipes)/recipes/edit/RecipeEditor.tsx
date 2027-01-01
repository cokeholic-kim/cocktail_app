"use client";

import { useSearchParams } from "next/navigation";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { DetailNotice } from "@/app/(common)/components/detailNotice";
import { applySwap, findSwap } from "@/app/(common)/liquorSwap";
import { useApiBody } from "@/app/(common)/useApiBody";
import { useLiquors } from "@/app/(common)/useLiquors";
import type { Recipe } from "../../recipe";
import { EMPTY_FORM, toFormValues } from "../../recipeForm";
import RecipeForm from "./RecipeForm";

/** 새로 쓰기, 고치기(id), 바꿔 만들기(cocktail, recipe)를 주소로 구분해 입력 칸을 채움 */
export default function RecipeEditor() {
    const params = useSearchParams();
    const cocktailName = params.get("cocktail");
    const recipeId = params.get("id") ?? params.get("recipe");

    if (cocktailName) {
        return <CocktailRemix name={cocktailName} swapName={params.get("swap")} />;
    }
    if (recipeId) {
        return <RecipeSource key={recipeId} id={Number(recipeId) || 0} isRemix={!params.has("id")} />;
    }
    return <RecipeForm title="레시피 올리기" start={EMPTY_FORM} />;
}

function CocktailRemix({ name, swapName }: { name: string; swapName: string | null }) {
    const result = useApiBody<Cocktail>(`/cocktail/getDetail?name=${encodeURIComponent(name)}`);
    const liquors = useLiquors();

    if (!result?.ok || (swapName && !liquors?.ok)) {
        return (
            <DetailNotice result={result?.ok ? liquors : result} name={name} listPath="/cocktails" listLabel="칵테일 목록" />
        );
    }
    const liquor = liquors?.data?.find(({ ingredientName }) => ingredientName === swapName);
    const swap = liquor ? findSwap(result.data, liquor) : null;
    const source = swap ? applySwap(result.data, swap) : result.data;
    return (
        <RecipeForm
            title="바꿔 만들기"
            baseName={name}
            base={{ baseCocktailName: name }}
            start={{ ...toFormValues(source), name: "" }}
        />
    );
}

function RecipeSource({ id, isRemix }: { id: number; isRemix: boolean }) {
    const result = useApiBody<Recipe>(`/recipe/getDetail?id=${id}`);

    if (!result?.ok || (!isRemix && !result.data.isMine)) {
        return (
            <DetailNotice
                // 남의 레시피는 고칠 수 없으므로 없는 레시피와 똑같이 안내함
                result={result?.ok ? { ok: false, data: null, status: 400, error: "Not mine" } : result}
                name="레시피"
                listPath="/recipes"
                listLabel="모두의 레시피"
            />
        );
    }
    const recipe = result.data;
    const start = toFormValues(recipe);
    return isRemix ? (
        <RecipeForm title="바꿔 만들기" baseName={recipe.cocktailName} base={{ baseRecipeId: id }} start={{ ...start, name: "" }} />
    ) : (
        <RecipeForm title="레시피 고치기" saved={recipe} start={start} />
    );
}
