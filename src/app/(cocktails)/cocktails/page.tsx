"use client";

import { Suspense } from "react";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import CocktailCard from "@/app/(home)/cocktailCard";
import SearchBox from "@/app/common/components/searchBox";
import { DataStateNotice, NoticePanel, resolveListState } from "@/app/(common)/components/dataStateNotice";
import FilterGroup from "@/app/(common)/components/FilterGroup";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { METHOD_LABELS, methodLabel } from "@/app/(common)/drinkLabels";
import { isRegisterEnabled } from "@/app/(common)/environment";
import { useApiBody } from "@/app/(common)/useApiBody";
import { useQueryState } from "@/app/(common)/useQueryState";
import { useLoginContext } from "@/app/(context)/LoginContext";
import AddCocktail from "./AddCocktail";
import { filterCocktails, PROOF_OPTIONS } from "./filterCocktails";

const FIRST_COUNT = 12;
const MORE_COUNT = 24;

function CocktailList() {
    const cocktails = useApiBody<Cocktail[]>("/cocktail/getAll");
    const { isLogin } = useLoginContext();
    const { params, update } = useQueryState();

    const all = cocktails?.data ?? [];
    const filters = {
        search: params.get("q") ?? "",
        proof: params.get("proof") ?? "",
        method: params.get("method") ?? "",
        ingredient: params.get("ingredient") ?? "",
    };
    const shownCount = Number(params.get("show")) || FIRST_COUNT;

    const found = filterCocktails(all, filters);
    const hiddenCount = found.length - shownCount;
    const usedMethods = new Set(all.map(({ method }) => method));
    const methodOptions = [
        { value: "", label: "전체" },
        ...[...new Set([...Object.keys(METHOD_LABELS), ...usedMethods])]
            .filter((method) => usedMethods.has(method))
            .map((method) => ({ value: method, label: methodLabel(method) })),
    ];

    return (
        <div className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h1 className={uiTokenStyles.heading.page}>칵테일</h1>
                {isLogin && isRegisterEnabled && <AddCocktail />}
            </div>
            <DataStateNotice state={resolveListState(cocktails)} pageLabel="칵테일" />
            {all.length > 0 && (
                <>
                    <div className="mb-5 space-y-3.5 md:mb-8">
                        <SearchBox
                            label="칵테일 이름이나 재료로 찾기"
                            placeHolder="예: 마가리타, 라임 주스"
                            value={filters.search}
                            setSearchValue={(q) => update({ q, show: "" })}
                        />
                        <div className="flex flex-col gap-x-8 gap-y-2 md:flex-row md:flex-wrap">
                            <FilterGroup
                                label="도수"
                                options={PROOF_OPTIONS}
                                selected={filters.proof}
                                onSelect={(proof) => update({ proof, show: "" })}
                            />
                            <FilterGroup
                                label="방법"
                                options={methodOptions}
                                selected={filters.method}
                                onSelect={(method) => update({ method, show: "" })}
                            />
                        </div>
                        {filters.ingredient && (
                            <button
                                type="button"
                                className="min-h-[44px] rounded-full bg-okbit px-4 text-[15px] text-ink"
                                onClick={() => update({ ingredient: "", show: "" })}
                            >
                                {filters.ingredient} 들어간 칵테일만 보는 중,{" "}
                                <span className="underline underline-offset-4">해제</span>
                            </button>
                        )}
                    </div>
                    <p role="status" className="mb-4 font-semibold">
                        칵테일 {found.length}개
                    </p>
                    {found.length === 0 && (
                        <NoticePanel
                            title="조건에 맞는 칵테일이 없어요"
                            description="검색어를 줄이거나 필터를 풀어 보세요."
                        >
                            <button
                                type="button"
                                className={uiTokenStyles.button.primary}
                                onClick={() => update({ q: "", proof: "", method: "", ingredient: "", show: "" })}
                            >
                                조건 모두 지우기
                            </button>
                        </NoticePanel>
                    )}
                    <div className={uiTokenStyles.layout.grid}>
                        {found.slice(0, shownCount).map((cocktail) => (
                            <CocktailCard key={cocktail.cocktailName} cocktail={cocktail} />
                        ))}
                    </div>
                    {hiddenCount > 0 && (
                        <div className="mt-9 text-center">
                            <button
                                type="button"
                                className={`${uiTokenStyles.button.secondary} w-full max-w-[420px]`}
                                onClick={() => update({ show: String(shownCount + MORE_COUNT) })}
                            >
                                더 보기 ({hiddenCount}개 남음)
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function CocktailsPage() {
    return (
        <Suspense>
            <CocktailList />
        </Suspense>
    );
}
