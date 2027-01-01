"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import type { Ingredient } from "@/app/(ingredients)/ingredients/page";
import SearchBox from "@/app/common/components/searchBox";
import { countIngredientUses, findCocktails } from "@/app/(common)/cocktailFinder";
import { DataStateNotice, resolveListState } from "@/app/(common)/components/dataStateNotice";
import IngredientChip from "@/app/(common)/components/IngredientChip";
import IngredientGroups from "@/app/(common)/components/IngredientGroups";
import ListFallback from "@/app/(common)/components/ListFallback";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import { useLiquors } from "@/app/(common)/useLiquors";
import { usePantry } from "@/app/(common)/usePantry";
import { useLoginContext } from "@/app/(context)/LoginContext";
import FinderResult from "./FinderResult";

function Finder() {
    const ingredients = useApiBody<Ingredient[]>("/ingredient/getAll");
    const cocktails = useApiBody<Cocktail[]>("/cocktail/getAll");
    // 전통주 정보를 받지 못해도 원래 레시피대로 찾음
    const liquors = useLiquors()?.data ?? [];
    const { owned, toggle, clear } = usePantry();
    const { isLogin } = useLoginContext();
    const savedPlace = isLogin ? "내 계정" : "이 브라우저";
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    // 좁은 화면에서는 고르기와 결과를 한 번에 하나씩 보여 줌. 넓은 화면에서는 늘 나란히 보임
    const isResultView = useSearchParams().get("view") === "result";

    const ingredientState = resolveListState(ingredients);
    const cocktailState = resolveListState(cocktails);

    if (ingredientState !== "ready" || cocktailState !== "ready") {
        const [state, label] =
            ingredientState !== "ready" ? ([ingredientState, "재료"] as const) : ([cocktailState, "칵테일"] as const);
        return (
            <div className={`${uiTokenStyles.layout.gutter} py-10`}>
                <h1 className={`${uiTokenStyles.heading.page} mb-5`}>가진 재료를 골라 주세요</h1>
                <DataStateNotice state={state} pageLabel={label} />
            </div>
        );
    }

    const cocktailList = cocktails?.data ?? [];
    const result = findCocktails(cocktailList, owned, liquors);

    return (
        <div className="grid flex-1 md:grid-cols-[1fr_1.15fr]">
            <div
                className={`${isResultView ? "hidden md:block" : ""} min-w-0 px-4 pt-5 sm:px-6 md:pb-16 md:pr-10 md:pt-10 lg:pl-[max(3.5rem,calc((100vw-1168px)/2))]`}
            >
                <h1 className={uiTokenStyles.heading.page}>가진 재료를 골라 주세요</h1>
                <div className="mb-3 flex min-h-[44px] items-center justify-between gap-3">
                    <p className="text-muted">
                        {owned.length > 0
                            ? `${owned.length}개를 골랐어요. ${savedPlace}에 저장돼요.`
                            : `고른 재료는 ${savedPlace}에 저장돼요.`}
                    </p>
                    {owned.length > 0 && (
                        <button
                            type="button"
                            className={`${uiTokenStyles.button.text} shrink-0 text-ink`}
                            onClick={clear}
                        >
                            모두 지우기
                        </button>
                    )}
                </div>
                <SearchBox
                    hideLabel
                    label="재료 검색"
                    placeHolder="재료 이름으로 찾기"
                    value={search}
                    setSearchValue={setSearch}
                />
                <div className="mt-6">
                    <IngredientGroups
                        ingredients={ingredients?.data ?? []}
                        uses={countIngredientUses(cocktailList)}
                        search={search}
                        category={category}
                        onCategoryChange={setCategory}
                        listClassName="flex flex-wrap gap-2 md:gap-2.5"
                        renderItem={({ ingredientName }) => (
                            <IngredientChip
                                name={ingredientName}
                                selected={owned.includes(ingredientName)}
                                onToggle={() => toggle(ingredientName)}
                            />
                        )}
                    />
                </div>
                <div className="sticky bottom-[calc(64px+env(safe-area-inset-bottom))] z-10 -mx-4 mt-8 border-t border-line bg-white px-4 py-2.5 sm:-mx-6 sm:px-6 md:hidden">
                    <Link href="/myingredients?view=result" className={`${uiTokenStyles.button.primary} w-full`}>
                        {result.ready.length > 0 ? `만들 수 있는 ${result.ready.length}잔 보기` : "결과 보기"}
                    </Link>
                </div>
            </div>
            <div
                className={`${isResultView ? "" : "hidden md:block"} min-w-0 bg-noerok px-4 pb-14 pt-3 text-white sm:px-6 md:pl-10 md:pt-4 lg:pr-[max(3.5rem,calc((100vw-1168px)/2))]`}
            >
                <Link href="/myingredients" className={`${uiTokenStyles.button.text} md:hidden`}>
                    재료 다시 고르기
                </Link>
                {/* 넓은 화면에서 재료를 아래까지 내려 보며 골라도 결과가 계속 보이게 함 */}
                <div className="scrollbar-none md:sticky md:top-0 md:max-h-screen md:overflow-y-auto md:py-6">
                    <FinderResult {...result} hasOwned={owned.length > 0} onAdd={toggle} />
                </div>
            </div>
        </div>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function MyIngredientsPage() {
    return (
        <Suspense fallback={<ListFallback title="가진 재료를 골라 주세요" />}>
            <Finder />
        </Suspense>
    );
}
