"use client";

import { Suspense } from "react";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import SearchBox from "@/app/common/components/searchBox";
import { countIngredientUses } from "@/app/(common)/cocktailFinder";
import { DataStateNotice, resolveListState } from "@/app/(common)/components/dataStateNotice";
import IngredientGroups from "@/app/(common)/components/IngredientGroups";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { isRegisterEnabled } from "@/app/(common)/environment";
import { useApiBody } from "@/app/(common)/useApiBody";
import { useQueryState } from "@/app/(common)/useQueryState";
import { useLoginContext } from "@/app/(context)/LoginContext";
import AddIngredient from "./AddIngredient";
import IngredientCard from "./IngredientCard";

export interface Ingredient {
    ingredientName: string;
    enName: string;
    category: string;
    description?: string | null;
    imagePath: string;
    usedCocktail: UsedCocktail[] | null;
}

interface UsedCocktail {
    cocktailName: string;
    imagePath: string;
}

function IngredientList() {
    const ingredients = useApiBody<Ingredient[]>("/ingredient/getAll");
    const cocktails = useApiBody<Cocktail[]>("/cocktail/getAll");
    const { isLogin } = useLoginContext();
    const { params, update } = useQueryState();
    const uses = countIngredientUses(cocktails?.data ?? []);
    const state = resolveListState(ingredients);

    return (
        <div className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`}>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className={uiTokenStyles.heading.page}>재료</h1>
                    <p className="mt-1 text-muted">재료를 누르면 그 재료로 만드는 칵테일을 볼 수 있어요.</p>
                </div>
                {isLogin && isRegisterEnabled && <AddIngredient />}
            </div>
            <DataStateNotice state={state} pageLabel="재료" />
            {state === "ready" && (
                <>
                    <SearchBox
                        label="재료 이름으로 찾기"
                        placeHolder="예: 진, 베르무트"
                        value={params.get("q") ?? ""}
                        setSearchValue={(q) => update({ q })}
                    />
                    <div className="mt-8">
                        <IngredientGroups
                            ingredients={ingredients?.data ?? []}
                            uses={uses}
                            search={params.get("q") ?? ""}
                            category={params.get("category") ?? ""}
                            onCategoryChange={(category) => update({ category })}
                            listClassName="grid gap-x-10 sm:grid-cols-2"
                            renderItem={({ ingredientName }) => (
                                <IngredientCard
                                    ingredientName={ingredientName}
                                    useCount={cocktails?.ok ? (uses.get(ingredientName) ?? 0) : undefined}
                                />
                            )}
                        />
                    </div>
                </>
            )}
        </div>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function IngredientsPage() {
    return (
        <Suspense>
            <IngredientList />
        </Suspense>
    );
}
