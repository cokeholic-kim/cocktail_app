"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CocktailPicture from "@/app/(common)/components/CocktailPicture";
import { DataStateNotice, NoticePanel } from "@/app/(common)/components/dataStateNotice";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { fetchApiBody, type FetchResult } from "@/app/(common)/fetchUtils";
import { postApi } from "@/app/(common)/memberApi";
import { useLoginContext } from "@/app/(context)/LoginContext";
import { recipeDetailPath, recipeEditPath, type Recipe } from "@/app/(recipes)/recipe";

interface MyRecipe extends Recipe {
    /** 마지막으로 본 뒤 생긴 반응 수 */
    newCount: number;
}

interface MyRecipes {
    recipes: MyRecipe[];
    /** 목록을 만든 시각. 이때까지의 반응을 본 것으로 함 */
    checkedAt: string;
}

/** 내가 올린 레시피와 받은 반응. 열면 새 반응 표시가 사라짐 */
export default function MyRecipeList() {
    const { reload } = useLoginContext();
    const [result, setResult] = useState<FetchResult<MyRecipes> | null>(null);

    useEffect(() => {
        let ignore = false;
        const load = async () => {
            const loaded = await fetchApiBody<MyRecipes>("/my/recipes");
            if (ignore) {
                return;
            }
            setResult(loaded);
            if (loaded.ok && loaded.data.recipes.some(({ newCount }) => newCount > 0)) {
                await postApi("/my/recipes/seen", { checkedAt: loaded.data.checkedAt });
                await reload();
            }
        };
        void load();
        return () => {
            ignore = true;
        };
    }, [reload]);

    return (
        <div className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`}>
            <Link href="/my" className={uiTokenStyles.button.text}>
                내 정보
            </Link>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h1 className={uiTokenStyles.heading.page}>내 레시피</h1>
                <Link href="/recipes/edit" className={uiTokenStyles.button.primary}>
                    레시피 올리기
                </Link>
            </div>
            {!result?.ok && <DataStateNotice state={result ? "error" : "loading"} pageLabel="내 레시피" />}
            {result?.data?.recipes.length === 0 && (
                <NoticePanel title="아직 올린 레시피가 없어요" description="공식 칵테일을 조금만 바꿔도 나만의 레시피가 돼요." />
            )}
            <ul className="max-w-3xl">
                {result?.data?.recipes.map((recipe) => (
                    <li key={recipe.id} className="border-b border-line py-4">
                        <Link
                            href={recipe.isPublic ? recipeDetailPath(recipe.id) : recipeEditPath(recipe.id)}
                            className="group flex items-center gap-4"
                        >
                            <span className="flex h-24 w-20 shrink-0 items-center justify-center rounded-md bg-okbit text-ink">
                                <CocktailPicture cocktail={recipe} className="h-20 w-auto max-w-full" />
                            </span>
                            <span className="min-w-0">
                                <span className="flex flex-wrap items-center gap-x-3">
                                    <span className={`${uiTokenStyles.card.title} break-words group-hover:text-seokganju`}>
                                        {recipe.cocktailName}
                                    </span>
                                    {!recipe.isPublic && (
                                        <span className="rounded-full bg-okbit px-2.5 py-0.5 text-sm">임시 저장</span>
                                    )}
                                    {recipe.newCount > 0 && (
                                        <span className="rounded-full bg-seokganju px-2.5 py-0.5 text-sm font-semibold text-white">
                                            새 반응 {recipe.newCount}개
                                        </span>
                                    )}
                                </span>
                                {recipe.isPublic ? (
                                    <span className="mt-1 block text-[15px]">
                                        좋아요 {recipe.likeCount}, 찜 {recipe.favoriteCount}, 만들어 본 사람 {recipe.madeCount}, 댓글{" "}
                                        {recipe.commentCount}
                                    </span>
                                ) : (
                                    <span className="mt-1 block text-[15px] text-muted">이어서 쓰고 공개해 보세요.</span>
                                )}
                                {recipe.isHidden && (
                                    <span className="mt-1 block text-[15px] text-danger">
                                        신고로 가려졌어요. 관리자가 확인하고 있어요.
                                    </span>
                                )}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
